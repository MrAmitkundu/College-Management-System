import calendar
import re
from datetime import date, datetime, timedelta
from decimal import Decimal, InvalidOperation

from django.shortcuts import render, get_object_or_404
from django.core.cache import cache
from django.db import transaction
from django.db.models import Count, Min, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone
from django.utils.dateparse import parse_date

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Student,
    Faculty,
    Transaction,
    Examination,
    Notice,
    RecentActivity,
)

from .serializers import (
    StudentSerializer,
    FacultySerializer,
    TransactionSerializer,
    ExaminationSerializer,
    NoticeSerializer,
    RecentActivitySerializer,
    _promotion_cache_key,
)


def _log_activity(text, category="General", performed_by="Admin", reference_id=None):
    """Safely record an event into recent_activities without breaking main requests."""
    try:
        RecentActivity.objects.create(
            text=str(text)[:255],
            category=category,
            performed_by=performed_by,
            reference_id=str(reference_id) if reference_id is not None else None,
        )
    except Exception:
        pass


def _format_ordinal(num):
    num = max(1, min(8, int(num)))
    if num == 1:
        return "1st"
    if num == 2:
        return "2nd"
    if num == 3:
        return "3rd"
    return f"{num}th"


def _step_semester(current_sem, delta):
    match = re.search(r"(\d+)", str(current_sem or ""))
    num = int(match.group(1)) if match else 0
    new_num = max(1, min(8, num + delta))
    return _format_ordinal(new_num)


def _extract_semester_number(sem_value):
    if sem_value in (None, ""):
        return None
    match = re.search(r"(\d+)", str(sem_value))
    return int(match.group(1)) if match else None


def _generate_student_id():
    """Generate the next STU_NNN ID using the existing ID convention."""
    highest_number = 0
    for existing_id in Student.objects.values_list("student_id", flat=True):
        match = re.fullmatch(r"STU_(\d+)", str(existing_id or ""), re.IGNORECASE)
        if match:
            highest_number = max(highest_number, int(match.group(1)))

    candidate_number = highest_number + 1
    candidate = f"STU_{candidate_number:03d}"
    while Student.objects.filter(pk=candidate).exists():
        candidate_number += 1
        candidate = f"STU_{candidate_number:03d}"
    return candidate


@api_view(["GET", "POST"])
def student_list(request):
    if request.method == "GET":
        students = Student.objects.all().order_by("student_id")
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

    serializer = StudentSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    # Never accept a client-provided ID or status. Every new student starts
    # with Pending Fee and cannot be reverted to a previous semester.
    with transaction.atomic():
        student = serializer.save(
            student_id=_generate_student_id(),
            status="Pending Fee",
        )
        cache.delete(_promotion_cache_key(student.student_id))

    _log_activity(
        text=f"New student {student.student_name} enrolled ({student.department or 'General'}, {student.semester or '1st'} Sem)",
        category="Students",
        reference_id=student.student_id,
    )

    return Response(StudentSerializer(student).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def department_list(request):
    """Return distinct department names from existing database records.

    The current project does not define a Department Django model, so this
    endpoint uses department fields already present in Student, Faculty, and
    Examination records.
    """
    names = set()
    for model in (Student, Faculty, Examination):
        names.update(
            model.objects.exclude(department__isnull=True)
            .exclude(department__exact="")
            .values_list("department", flat=True)
        )

    return Response(sorted(names, key=str.casefold))


@api_view(["PATCH", "PUT"])
def edit_student(request, student_id):
    student = get_object_or_404(Student, pk=student_id)
    data = {
        k: v for k, v in request.data.items()
        if k not in {"student_id", "semester", "status"}
    }
    if "date_of_birth" in data and data["date_of_birth"] == "":
        data["date_of_birth"] = None
    if "admission_date" in data and data["admission_date"] == "":
        data["admission_date"] = None

    serializer = StudentSerializer(student, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    _log_activity(
        text=f"Updated profile details for student {student.student_name} ({student.student_id})",
        category="Students",
        reference_id=student.student_id,
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
def promote_student(request, student_id):
    student = get_object_or_404(Student, pk=student_id)

    if (student.status or "").strip().lower() != "active":
        return Response(
            {"detail": "Only Active students can be promoted."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    current_match = re.search(r"(\d+)", str(student.semester or ""))
    current_num = int(current_match.group(1)) if current_match else 0
    if current_num >= 8:
        return Response(
            {"detail": "Student is already in the maximum semester (8th)."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    previous_semester = _format_ordinal(current_num)
    next_semester = _step_semester(student.semester, +1)

    Student.objects.filter(pk=student.pk).update(
        semester=next_semester,
        status="Pending Fee",
    )
    # Mark this student as eligible for rollback until their new semester fee is approved
    cache.set(_promotion_cache_key(student.student_id), previous_semester, timeout=None)

    student.refresh_from_db()

    _log_activity(
        text=f"Promoted {student.student_name} to {next_semester} semester (Pending Fee)",
        category="Students",
        reference_id=student.student_id,
    )

    return Response(StudentSerializer(student).data, status=status.HTTP_200_OK)


@api_view(["POST"])
def approve_pending_fee(request, student_id):
    student = get_object_or_404(Student, pk=student_id)
    txn_id = (request.data.get("transaction_id") or request.data.get("txn_id") or "").strip()

    if not txn_id:
        return Response(
            {"ok": False, "reason": "Transaction ID is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    txn = Transaction.objects.filter(txn_id__iexact=txn_id).first()
    if not txn:
        return Response(
            {"ok": False, "reason": "Transaction ID not found."},
            status=status.HTTP_200_OK,
        )

    if (txn.payment_status or "").strip().lower() != "paid":
        return Response(
            {"ok": False, "reason": "Transaction payment status is not Paid."},
            status=status.HTTP_200_OK,
        )

    matches_student_fk = txn.student_id and txn.student_id.lower() == student.student_id.lower()
    matches_student_name = (
        (student.student_name or "").strip().lower() == (txn.student_name or "").strip().lower()
    )
    if not (matches_student_fk or matches_student_name):
        return Response(
            {"ok": False, "reason": "Student name or ID does not match the transaction record."},
            status=status.HTTP_200_OK,
        )

    if (txn.payment_type or "").strip().lower() != "semester fee":
        return Response(
            {
                "ok": False,
                "reason": f"Transaction payment type must be Semester Fee (found: {txn.payment_type or 'N/A'}).",
            },
            status=status.HTTP_200_OK,
        )

    student_sem = _extract_semester_number(student.semester)
    txn_sem = _extract_semester_number(txn.semester)
    if student_sem is None or txn_sem is None or txn_sem != student_sem:
        return Response(
            {
                "ok": False,
                "reason": (
                    f"Transaction semester ({txn.semester or 'N/A'}) does not match "
                    f"student's current semester ({student.semester or 'N/A'})."
                ),
            },
            status=status.HTTP_200_OK,
        )

    today = timezone.localdate()
    cutoff = today - timedelta(days=30)
    if not txn.date or txn.date < cutoff or txn.date > today:
        return Response(
            {"ok": False, "reason": "Transaction date is not within the last 30 days."},
            status=status.HTTP_200_OK,
        )

    Student.objects.filter(pk=student.pk).update(status="Active")
    cache.delete(_promotion_cache_key(student.student_id))
    student.refresh_from_db()

    _log_activity(
        text=f"Approved semester fee for {student.student_name} (Txn: {txn.txn_id})",
        category="Transactions",
        reference_id=txn.txn_id,
    )

    return Response(
        {
            "ok": True,
            "student": StudentSerializer(student).data,
            "transaction": TransactionSerializer(txn).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
def revert_semester(request, student_id):
    student = get_object_or_404(Student, pk=student_id)

    if (student.status or "").strip().lower() != "pending fee":
        return Response(
            {"detail": "Only students with Pending Fee status can be reverted."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    previous_semester = cache.get(_promotion_cache_key(student.student_id))
    if not previous_semester:
        return Response(
            {
                "detail": "Newly admitted students cannot be reverted to a previous semester."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    Student.objects.filter(pk=student.pk).update(
        semester=previous_semester,
        status="Active",
    )
    cache.delete(_promotion_cache_key(student.student_id))
    student.refresh_from_db()

    _log_activity(
        text=f"Reverted {student.student_name} back to {previous_semester} semester",
        category="Students",
        reference_id=student.student_id,
    )

    return Response(StudentSerializer(student).data, status=status.HTTP_200_OK)


def _generate_faculty_id():
    """Generate the next FAC_NNN ID while ignoring malformed legacy rows."""
    highest_number = 0
    for existing_id in Faculty.objects.values_list("faculty_id", flat=True):
        match = re.fullmatch(r"FAC[_-](\d+)", str(existing_id or ""), re.IGNORECASE)
        if match:
            highest_number = max(highest_number, int(match.group(1)))

    candidate_number = highest_number + 1
    candidate = f"FAC_{candidate_number:03d}"
    while Faculty.objects.filter(pk=candidate).exists():
        candidate_number += 1
        candidate = f"FAC_{candidate_number:03d}"
    return candidate


@api_view(["GET", "POST"])
def faculty_list(request):
    if request.method == "GET":
        faculty = Faculty.objects.all().order_by("faculty_id")
        serializer = FacultySerializer(faculty, many=True)
        return Response(serializer.data)

    # Translate the UI field names to the actual faculty table columns.
    data = {
        "teacher_name": (request.data.get("teacher_name") or request.data.get("name") or "").strip(),
        "department": (request.data.get("department") or request.data.get("dept") or "").strip(),
        "designation": (request.data.get("designation") or request.data.get("role") or "").strip(),
        "email": (request.data.get("email") or "").strip().lower(),
        "phone_number": (request.data.get("phone_number") or "").strip() or None,
    }

    serializer = FacultySerializer(data=data)
    serializer.is_valid(raise_exception=True)

    if data["email"] and Faculty.objects.filter(email__iexact=data["email"]).exists():
        return Response(
            {"email": ["A faculty member with this email address already exists."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        faculty_member = serializer.save(faculty_id=_generate_faculty_id())

    _log_activity(
        text=f"Added faculty member {faculty_member.teacher_name} ({faculty_member.department or 'General'})",
        category="Faculty",
        reference_id=faculty_member.faculty_id,
    )

    return Response(
        FacultySerializer(faculty_member).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["PATCH", "PUT"])
def edit_faculty(request, faculty_id):
    faculty_member = get_object_or_404(Faculty, pk=faculty_id)

    data = {}
    if "teacher_name" in request.data or "name" in request.data:
        name_val = (request.data.get("teacher_name") or request.data.get("name") or "").strip()
        if not name_val:
            return Response(
                {"teacher_name": ["Faculty name is required."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        data["teacher_name"] = name_val

    if "department" in request.data or "dept" in request.data:
        data["department"] = (request.data.get("department") or request.data.get("dept") or "").strip() or None

    if "designation" in request.data or "role" in request.data:
        data["designation"] = (request.data.get("designation") or request.data.get("role") or "").strip() or None

    if "email" in request.data:
        email_val = (request.data.get("email") or "").strip().lower()
        if email_val and Faculty.objects.filter(email__iexact=email_val).exclude(pk=faculty_member.pk).exists():
            return Response(
                {"email": ["A faculty member with this email address already exists."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        data["email"] = email_val or None

    if "phone_number" in request.data:
        data["phone_number"] = (request.data.get("phone_number") or "").strip() or None

    serializer = FacultySerializer(faculty_member, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    _log_activity(
        text=f"Updated profile details for faculty {faculty_member.teacher_name} ({faculty_member.faculty_id})",
        category="Faculty",
        reference_id=faculty_member.faculty_id,
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# TRANSACTION API
# ==========================================

def _generate_txn_id():
    """Generate the next TXN_NNN ID using the database primary key format."""
    highest_number = 0
    for existing_id in Transaction.objects.values_list("txn_id", flat=True):
        match = re.fullmatch(r"TXN[_-](\d+)", str(existing_id or ""), re.IGNORECASE)
        if match:
            highest_number = max(highest_number, int(match.group(1)))

    candidate_number = highest_number + 1
    candidate = f"TXN_{candidate_number:03d}"
    while Transaction.objects.filter(pk=candidate).exists():
        candidate_number += 1
        candidate = f"TXN_{candidate_number:03d}"
    return candidate


@api_view(["GET", "POST"])
def transaction_list(request):
    if request.method == "GET":
        transactions = Transaction.objects.select_related("student").all().order_by("-date", "-txn_id")
        serializer = TransactionSerializer(transactions, many=True)
        return Response(serializer.data)

    raw_student = str(request.data.get("student_name") or request.data.get("student") or "").strip()
    raw_student_id = str(request.data.get("student_id") or "").strip()
    payment_type = str(request.data.get("payment_type") or request.data.get("type") or "").strip()
    raw_amount = str(request.data.get("amount") or "").replace("₹", "").replace(",", "").strip()
    payment_status = str(request.data.get("payment_status") or request.data.get("status") or "Paid").strip()
    department = str(request.data.get("department") or "").strip()
    raw_semester = request.data.get("semester")

    # Extract STU_XXX if typed inline like "Priya Sen (STU_005)"
    if not raw_student_id and raw_student:
        id_match = re.search(r"\b(STU[_-]\d+)\b", raw_student, re.IGNORECASE)
        if id_match:
            raw_student_id = id_match.group(1).upper().replace("-", "_")
            raw_student = re.sub(r"\(\s*STU[_-]\d+\s*\)", "", raw_student, flags=re.IGNORECASE).strip()

    linked_student = None
    if raw_student_id:
        linked_student = Student.objects.filter(student_id__iexact=raw_student_id).first()
    elif raw_student:
        matching_students = Student.objects.filter(student_name__iexact=raw_student)
        if matching_students.count() == 1:
            linked_student = matching_students.first()

    errors = {}
    if not linked_student:
        errors["student_id"] = [
            "A valid enrolled Student ID is required to verify the student's current semester."
        ]

    if not payment_type:
        errors["payment_type"] = ["Payment type is required."]

    amount_decimal = None
    if not raw_amount:
        errors["amount"] = ["Amount is required."]
    else:
        try:
            amount_decimal = Decimal(raw_amount)
            if amount_decimal <= 0:
                errors["amount"] = ["Amount must be greater than zero."]
        except InvalidOperation:
            errors["amount"] = ["Enter a valid numeric amount."]

    requested_sem = _extract_semester_number(raw_semester)
    current_sem = _extract_semester_number(linked_student.semester) if linked_student else None

    if linked_student:
        if current_sem is None:
            errors["semester"] = [
                f"{linked_student.student_name} ({linked_student.student_id}) does not have an assigned semester in the database."
            ]
        elif requested_sem is not None and requested_sem != current_sem:
            direction = "past" if requested_sem < current_sem else "upcoming"
            errors["semester"] = [
                f"Cannot record {payment_type or 'fee'} for {direction} Semester {requested_sem}. "
                f"{linked_student.student_name} ({linked_student.student_id}) is currently in Semester {current_sem}."
            ]

    # Enforce single Semester Fee rule for the student's current semester
    if linked_student and current_sem is not None and requested_sem in (None, current_sem):
        if payment_type.lower() == "semester fee":
            # 1. Check past transaction history for this student_id and current semester
            existing_txn = Transaction.objects.filter(
                student__student_id__iexact=linked_student.student_id,
                semester=current_sem,
                payment_type__iexact="Semester Fee",
            ).filter(
                Q(payment_status__iexact="Paid") | Q(payment_status__iexact="Pending")
            ).first()

            if existing_txn:
                errors["semester"] = [
                    f"Semester {current_sem} fee already exists for {linked_student.student_name} "
                    f"({linked_student.student_id}) under {existing_txn.txn_id} ({existing_txn.payment_status})."
                ]
            else:
                # 2. Check student table status for current semester
                student_current_status = (linked_student.status or "").strip().lower()
                if student_current_status == "active":
                    errors["semester"] = [
                        f"{linked_student.student_name} ({linked_student.student_id}) is already Active "
                        f"in Semester {current_sem}. Duplicate Semester Fee is not allowed."
                    ]

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    student_name = linked_student.student_name
    if not department and linked_student.department:
        department = linked_student.department

    payload = {
        "student_name": student_name,
        "student": linked_student.pk,
        "payment_type": payment_type,
        "semester": current_sem,
        "amount": amount_decimal,
        "payment_status": payment_status or "Paid",
        "department": department or None,
    }

    serializer = TransactionSerializer(data=payload)
    serializer.is_valid(raise_exception=True)

    with transaction.atomic():
        txn_obj = serializer.save(
            txn_id=_generate_txn_id(),
            date=timezone.localdate(),
        )

    _log_activity(
        text=f"Recorded {txn_obj.payment_type} (Sem {txn_obj.semester}) of ₹{txn_obj.amount} for {txn_obj.student_name} ({txn_obj.payment_status})",
        category="Transactions",
        reference_id=txn_obj.txn_id,
    )

    return Response(TransactionSerializer(txn_obj).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
def transaction_detail(request, txn_id):
    txn_obj = get_object_or_404(Transaction, pk=txn_id)
    student_name = txn_obj.student_name or "Unknown Student"
    payment_type = txn_obj.payment_type or "Transaction"
    amount = txn_obj.amount
    txn_obj.delete()

    _log_activity(
        text=f"Deleted {payment_type} ({txn_id}) of ₹{amount} for {student_name}",
        category="Transactions",
        reference_id=txn_id,
    )

    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST", "PATCH"])
def approve_transaction(request, txn_id):
    txn_obj = get_object_or_404(Transaction, pk=txn_id)

    if (txn_obj.payment_status or "").strip().lower() == "paid":
        return Response(
            {"detail": "This transaction is already marked as Paid."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    Transaction.objects.filter(pk=txn_obj.pk).update(payment_status="Paid")
    txn_obj.refresh_from_db()

    _log_activity(
        text=f"Approved {txn_obj.payment_type or 'transaction'} ({txn_obj.txn_id}) of ₹{txn_obj.amount} for {txn_obj.student_name or 'Student'}",
        category="Transactions",
        reference_id=txn_obj.txn_id,
    )

    return Response(TransactionSerializer(txn_obj).data, status=status.HTTP_200_OK)


def _department_exam_prefix(department):
    """Return the established subject-code prefix for a department."""
    known_prefixes = {
        "arts": "ART",
        "bba": "BBA",
        "bca": "BCA",
        "commerce": "COM",
        "computer science": "CS",
        "geography": "GEO",
        "mathematics": "MATH",
        "zoology": "ZOOG",
        "physics": "PHY",
        "electronics": "ECE",
        "mechanical": "MECH",
    }
    normalized = " ".join(str(department).strip().lower().split())
    if normalized in known_prefixes:
        return known_prefixes[normalized]

    # Fallback for departments not listed above: use their initials.
    words = re.findall(r"[A-Za-z0-9]+", str(department))
    prefix = "".join(word[0] for word in words).upper() or "EXAM"
    return prefix[:8]


def _generate_exam_id(department, semester):
    """Generate IDs in the existing format, e.g. CS_601, CS_602."""
    prefix = _department_exam_prefix(department)
    code_start = f"{prefix}_{semester}"
    highest_sequence = 0

    for existing_id in Examination.objects.filter(exam_id__startswith=code_start).values_list("exam_id", flat=True):
        match = re.fullmatch(rf"{re.escape(code_start)}(\d{{2,}})", str(existing_id or ""), re.IGNORECASE)
        if match:
            highest_sequence = max(highest_sequence, int(match.group(1)))

    sequence = highest_sequence + 1
    candidate = f"{code_start}{sequence:02d}"
    while Examination.objects.filter(pk=candidate).exists():
        sequence += 1
        candidate = f"{code_start}{sequence:02d}"
    return candidate


def _parse_exam_time(value):
    """Parse a time such as '10:00 AM' or '1:00 PM' from a slot label."""
    value = str(value or "").strip()
    for time_format in ("%I:%M %p", "%I %p", "%H:%M"):
        try:
            return datetime.strptime(value.upper(), time_format).time()
        except ValueError:
            continue
    return None


def _get_exam_status(exam_date, time_slot, now=None):
    """Calculate status from the exam date and its start/end clock times."""
    if not exam_date or not time_slot:
        return "Scheduled"

    # Current configured local timezone (Asia/Kolkata for this college app).
    current = now or timezone.localtime(timezone.now())
    parts = re.split(r"\s*(?:-|–|—)\s*", str(time_slot), maxsplit=1)
    if len(parts) != 2:
        return "Scheduled"

    start_time = _parse_exam_time(parts[0])
    end_time = _parse_exam_time(parts[1])
    if not start_time or not end_time:
        return "Scheduled"

    exam_start = timezone.make_aware(
        datetime.combine(exam_date, start_time),
        timezone.get_current_timezone(),
    )
    exam_end = timezone.make_aware(
        datetime.combine(exam_date, end_time),
        timezone.get_current_timezone(),
    )

    if current < exam_start:
        return "Scheduled"
    if current < exam_end:
        return "On Going"
    return "Exam Finished"


@api_view(["GET", "POST"])
def examination_list(request):
    if request.method == "GET":
        examinations = Examination.objects.all().order_by("exam_id")
        records = ExaminationSerializer(examinations, many=True).data
        # Status is calculated at request time; the MySQL table has no status column.
        for exam, record in zip(examinations, records):
            record["status"] = _get_exam_status(exam.date, exam.time_slot)
        return Response(records)

    # The UI's Subject Code maps to the existing examination.exam_id column.
    data = {
        "department": str(request.data.get("department") or request.data.get("dept") or "").strip(),
        "subject": str(request.data.get("subject") or "").strip(),
        "semester": request.data.get("semester"),
        "date": request.data.get("date"),
        "room": str(request.data.get("room") or "").strip(),
        "time_slot": str(request.data.get("time_slot") or request.data.get("time") or "").strip(),
    }

    required_fields = {
        "department": "Department is required.",
        "subject": "Subject name is required.",
        "semester": "Semester is required.",
        "date": "Exam date is required.",
        "room": "Room / hall is required.",
        "time_slot": "Time slot is required.",
    }
    errors = {
        field: [message]
        for field, message in required_fields.items()
        if data[field] in (None, "")
    }
    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        semester_number = int(data["semester"])
    except (TypeError, ValueError):
        semester_number = 0
    if semester_number < 1 or semester_number > 8:
        return Response(
            {"semester": ["Semester must be between 1 and 8."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    data["semester"] = semester_number

    exam_date = parse_date(str(data["date"]))
    if not exam_date:
        return Response(
            {"date": ["Enter a valid exam date in YYYY-MM-DD format."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if exam_date < timezone.localdate():
        return Response(
            {"date": ["Past exam dates are not allowed. Select today or a future date."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    slot_parts = re.split(r"\s*(?:-|–|—)\s*", data["time_slot"], maxsplit=1)
    if (len(slot_parts) != 2 or not _parse_exam_time(slot_parts[0])
            or not _parse_exam_time(slot_parts[1])):
        return Response(
            {"time_slot": ["Use a valid time range, for example 10:00 AM - 1:00 PM."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if _parse_exam_time(slot_parts[1]) <= _parse_exam_time(slot_parts[0]):
        return Response(
            {"time_slot": ["The exam end time must be later than its start time."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Subject codes are generated only on the server; ignore any client value.
    data["exam_id"] = _generate_exam_id(data["department"], semester_number)

    serializer = ExaminationSerializer(data=data)
    serializer.is_valid(raise_exception=True)

    with transaction.atomic():
        examination = serializer.save()

    _log_activity(
        text=f"Scheduled {examination.subject} exam ({examination.department}, Sem {examination.semester}) on {examination.date}",
        category="Examinations",
        reference_id=examination.exam_id,
    )

    response_data = ExaminationSerializer(examination).data
    response_data["status"] = _get_exam_status(examination.date, examination.time_slot)
    return Response(response_data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "PUT", "DELETE"])
def examination_detail(request, exam_id):
    examination = get_object_or_404(Examination, pk=exam_id)

    if request.method == "DELETE":
        subject = examination.subject
        department = examination.department
        examination.delete()

        _log_activity(
            text=f"Deleted examination {subject} ({exam_id}, {department or 'General'})",
            category="Examinations",
            reference_id=exam_id,
        )

        return Response(status=status.HTTP_204_NO_CONTENT)

    data = {}
    errors = {}

    if "department" in request.data or "dept" in request.data:
        dept = str(request.data.get("department") or request.data.get("dept") or "").strip()
        if not dept:
            errors["department"] = ["Department is required."]
        else:
            data["department"] = dept

    if "subject" in request.data:
        subject = str(request.data.get("subject") or "").strip()
        if not subject:
            errors["subject"] = ["Subject name is required."]
        else:
            data["subject"] = subject

    if "semester" in request.data:
        try:
            semester_number = int(request.data.get("semester"))
        except (TypeError, ValueError):
            semester_number = 0
        if semester_number < 1 or semester_number > 8:
            errors["semester"] = ["Semester must be between 1 and 8."]
        else:
            data["semester"] = semester_number

    if "date" in request.data:
        exam_date = parse_date(str(request.data.get("date") or ""))
        if not exam_date:
            errors["date"] = ["Enter a valid exam date in YYYY-MM-DD format."]
        else:
            data["date"] = exam_date

    if "room" in request.data:
        room = str(request.data.get("room") or "").strip()
        if not room:
            errors["room"] = ["Room / hall is required."]
        else:
            data["room"] = room

    if "time_slot" in request.data or "time" in request.data:
        time_slot = str(request.data.get("time_slot") or request.data.get("time") or "").strip()
        slot_parts = re.split(r"\s*(?:-|–|—)\s*", time_slot, maxsplit=1)
        if (
            len(slot_parts) != 2
            or not _parse_exam_time(slot_parts[0])
            or not _parse_exam_time(slot_parts[1])
        ):
            errors["time_slot"] = ["Use a valid time range, for example 10:00 AM - 1:00 PM."]
        elif _parse_exam_time(slot_parts[1]) <= _parse_exam_time(slot_parts[0]):
            errors["time_slot"] = ["The exam end time must be later than its start time."]
        else:
            data["time_slot"] = time_slot

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    serializer = ExaminationSerializer(examination, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    _log_activity(
        text=f"Updated examination {examination.subject} ({examination.exam_id}, {examination.department or 'General'})",
        category="Examinations",
        reference_id=examination.exam_id,
    )

    response_data = ExaminationSerializer(examination).data
    response_data["status"] = _get_exam_status(examination.date, examination.time_slot)
    return Response(response_data, status=status.HTTP_200_OK)


def _generate_notice_id():
    """Generate the next integer primary key for unmanaged notice rows."""
    latest = Notice.objects.order_by("-notice_id").values_list("notice_id", flat=True).first()
    candidate = (latest or 0) + 1
    while Notice.objects.filter(pk=candidate).exists():
        candidate += 1
    return candidate


@api_view(["GET", "POST"])
def notice_list(request):
    if request.method == "GET":
        notices = Notice.objects.all().order_by("-date", "-notice_id")
        serializer = NoticeSerializer(notices, many=True)
        return Response(serializer.data)

    topic = str(
        request.data.get("notice_topic")
        or request.data.get("topic")
        or request.data.get("title")
        or ""
    ).strip()

    description = str(
        request.data.get("notice_description")
        or request.data.get("description")
        or request.data.get("text")
        or ""
    ).strip()

    raw_priority = str(request.data.get("priority") or "Low").strip().lower()
    priority_map = {
        "high": "High",
        "medium": "Medium",
        "low": "Low",
    }

    errors = {}
    if not topic:
        errors["notice_topic"] = ["Notice topic is required."]
    if not description:
        errors["notice_description"] = ["Notice description is required."]
    if raw_priority not in priority_map:
        errors["priority"] = ["Priority must be High, Medium, or Low."]

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    data = {
        "notice_topic": topic,
        "notice_description": description,
        "priority": priority_map[raw_priority],
    }

    serializer = NoticeSerializer(data=data)
    serializer.is_valid(raise_exception=True)

    with transaction.atomic():
        notice = serializer.save(
            notice_id=_generate_notice_id(),
            date=timezone.localdate(),
        )

    _log_activity(
        text=f"Published new {notice.priority} priority notice: {notice.notice_topic}",
        category="Notices",
        reference_id=notice.notice_id,
    )

    return Response(NoticeSerializer(notice).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
def notice_detail(request, notice_id):
    notice = get_object_or_404(Notice, pk=notice_id)
    topic = notice.notice_topic
    notice.delete()

    _log_activity(
        text=f"Deleted notice: {topic}",
        category="Notices",
        reference_id=notice_id,
    )

    return Response(status=status.HTTP_204_NO_CONTENT)


# ==========================================
# RECENT ACTIVITIES API
# ==========================================

@api_view(["GET"])
def activity_list(request):
    queryset = RecentActivity.objects.all().order_by("-created_at", "-activity_id")

    limit_param = request.query_params.get("limit")
    if limit_param:
        try:
            limit = int(limit_param)
            if limit > 0:
                queryset = queryset[:limit]
        except ValueError:
            pass

    serializer = RecentActivitySerializer(queryset, many=True)
    return Response(serializer.data)


# ==========================================
# DASHBOARD OVERVIEW API
# ==========================================

def _add_months(base_date, months):
    """Return a date shifted forward by `months` calendar months."""
    total_months = (base_date.year * 12 + (base_date.month - 1)) + months
    year = total_months // 12
    month = (total_months % 12) + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(base_date.day, last_day))


@api_view(["GET"])
def dashboard_overview(request):
    today = timezone.localdate()

    total_students = Student.objects.count()
    total_faculty = Faculty.objects.count()
    total_transactions = Transaction.objects.count()

    # Find the earliest record date across Student.admission_date and Transaction.date
    earliest_student_date = (
        Student.objects.exclude(admission_date__isnull=True)
        .aggregate(first_date=Min("admission_date"))
        .get("first_date")
    )
    earliest_txn_date = (
        Transaction.objects.exclude(date__isnull=True)
        .aggregate(first_date=Min("date"))
        .get("first_date")
    )

    candidate_dates = [d for d in (earliest_student_date, earliest_txn_date) if d is not None]
    first_record_date = min(candidate_dates) if candidate_dates else today
    if first_record_date > today:
        first_record_date = today

    # Build 6-month interval points from the first record's month up to today
    cursor = date(first_record_date.year, first_record_date.month, 1)
    current_month_start = date(today.year, today.month, 1)

    interval_starts = []
    while cursor <= current_month_start:
        interval_starts.append(cursor)
        cursor = _add_months(cursor, 6)

    if not interval_starts:
        interval_starts = [current_month_start]

    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    monthly_data = []

    for idx, period_start in enumerate(interval_starts):
        next_period_start = _add_months(period_start, 6)
        period_end = min(next_period_start - timedelta(days=1), today)

        # Cumulative enrolled students up to this 6-month session checkpoint
        students_count = Student.objects.filter(
            Q(admission_date__lte=period_end) | Q(admission_date__isnull=True)
        ).count()

        # Transactions recorded during this 6-month session window
        # (include undated rows in the initial baseline bucket so real counts match)
        txn_filter = Q(date__gte=period_start, date__lte=period_end)
        if idx == 0:
            txn_filter |= Q(date__isnull=True)

        transactions_count = Transaction.objects.filter(txn_filter).count()

        label = f"{month_names[period_start.month - 1]} {period_start.year}"
        monthly_data.append({
            "month": label,
            "students": students_count,
            "transactions": transactions_count,
        })

    return Response({
        "total_students": total_students,
        "total_faculty": total_faculty,
        "total_transactions": total_transactions,
        "monthly_data": monthly_data,
    })