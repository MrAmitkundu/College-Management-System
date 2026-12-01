<<<<<<< HEAD
import re
from datetime import datetime, timedelta

from django.shortcuts import render, get_object_or_404
from django.core.cache import cache
from django.db import transaction
from django.db.models import Count
=======
import calendar
import logging
import re
from datetime import date, datetime, timedelta
from decimal import Decimal, InvalidOperation

from django.shortcuts import render, get_object_or_404
from django.db import transaction
from django.db.models import Count, Min, Q
>>>>>>> origin/amit
from django.db.models.functions import TruncMonth
from django.utils import timezone
from django.utils.dateparse import parse_date

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Student,
<<<<<<< HEAD
    Transaction,
    Faculty,
    Examination,
    Notice,
=======
    Faculty,
    Transaction,
    Examination,
    Notice,
    RecentActivity,
    Semester,
    Subject,
    StudentMarks,
    AttendanceSession,
    AttendanceRecord,
    StudentInternship,
<<<<<<< HEAD
=======
    StudentPlacementProfile,
>>>>>>> origin/amit
)

from .serializers import (
    StudentSerializer,
<<<<<<< HEAD
    TransactionSerializer,
    FacultySerializer,
    ExaminationSerializer,
    NoticeSerializer,
    _promotion_cache_key,
)

=======
    FacultySerializer,
    TransactionSerializer,
    ExaminationSerializer,
    NoticeSerializer,
    RecentActivitySerializer,
    SemesterSerializer,
    SubjectSerializer,
    StudentMarksSerializer,
    StudentInternshipSerializer,
<<<<<<< HEAD
=======
    StudentPlacementProfileSerializer,
>>>>>>> origin/amit
    AttendanceSessionSerializer,
)

logger = logging.getLogger(__name__)


def _resolve_actor(request, fallback_role="Admin"):
    """Return 'Person Name (Role)' from request headers, payload, or DB lookup."""
    if request is None:
        return fallback_role

    actor_name = str(
        request.headers.get("X-Actor-Name")
        or request.data.get("performed_by_name")
        or ""
    ).strip()

    actor_role = str(
        request.headers.get("X-Actor-Role")
        or request.data.get("role")
        or request.query_params.get("role")
        or fallback_role
    ).strip().lower()

    actor_id = str(
        request.headers.get("X-Actor-Id")
        or request.data.get("user_id")
        or request.query_params.get("user_id")
        or ""
    ).strip()

    if not actor_name and actor_id:
        if actor_role == "faculty":
            fac = Faculty.objects.filter(faculty_id__iexact=actor_id).first()
            if fac and fac.teacher_name:
                actor_name = fac.teacher_name.strip()
        elif actor_role == "student":
            stu = Student.objects.filter(student_id__iexact=actor_id).first()
            if stu and stu.student_name:
                actor_name = stu.student_name.strip()

    role_label = actor_role.title() if actor_role else "Admin"
    if not actor_name:
        actor_name = role_label

    return f"{actor_name} ({role_label})"


def _log_activity(text, category="General", performed_by="Admin", reference_id=None, request=None):
    """Safely record an event into recent_activities without breaking main requests."""
    try:
        actor = _resolve_actor(request, fallback_role=performed_by) if request is not None else performed_by
        RecentActivity.objects.create(
            text=str(text)[:255],
            category=str(category or "General")[:30],
            performed_by=str(actor)[:100] if actor else "Admin",
            reference_id=str(reference_id)[:50] if reference_id is not None else None,
        )
    except Exception as exc:
        logger.warning("Failed to record RecentActivity (%s): %s", category, exc)

>>>>>>> origin/amit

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


<<<<<<< HEAD
=======
def _extract_semester_number(sem_value):
    if sem_value in (None, ""):
        return None
    match = re.search(r"(\d+)", str(sem_value))
    return int(match.group(1)) if match else None


>>>>>>> origin/amit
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
<<<<<<< HEAD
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
=======
    department_filter = str(request.query_params.get("department") or "").strip()

    if request.method == "GET":
        students = Student.objects.all().order_by("student_id")
        if department_filter:
            students = students.filter(department__iexact=department_filter)
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

<<<<<<< HEAD
=======
    actor_role = str(request.headers.get("X-Actor-Role") or "").strip().lower()
    if actor_role == "student":
        return Response(
            {"detail": "Students are not authorized to enroll new students."},
            status=status.HTTP_403_FORBIDDEN,
        )

>>>>>>> origin/amit
    payload = request.data.copy()
    if department_filter:
        payload["department"] = department_filter

    serializer = StudentSerializer(data=payload)
    serializer.is_valid(raise_exception=True)

    chosen_sem_num = _extract_semester_number(serializer.validated_data.get("semester")) or 1
    chosen_sem = _format_ordinal(chosen_sem_num)

<<<<<<< HEAD
    # Never accept a client-provided ID or status. Every new student starts
    # with Pending Fee, records current admission_date and normalized admision_sem,
    # and cannot be reverted below their admission semester.
=======
>>>>>>> origin/amit
    with transaction.atomic():
        student = serializer.save(
            student_id=_generate_student_id(),
            semester=chosen_sem,
            admision_sem=chosen_sem,
            admission_date=timezone.localdate(),
            status="Pending Fee",
        )

    _log_activity(
        text=f"New student {student.student_name} enrolled ({student.department or 'General'}, {student.semester or '1st'} Sem)",
        category="Students",
        reference_id=student.student_id,
        request=request,
    )
>>>>>>> origin/amit

    return Response(StudentSerializer(student).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def department_list(request):
<<<<<<< HEAD
    """Return distinct department names from existing database records.

    The current project does not define a Department Django model, so this
    endpoint uses department fields already present in Student, Faculty, and
    Examination records.
    """
=======
    """Return distinct department names from existing database records."""
    department_filter = str(request.query_params.get("department") or "").strip()
    if department_filter:
        return Response([department_filter])

>>>>>>> origin/amit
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
<<<<<<< HEAD
    data = {
        k: v for k, v in request.data.items()
        if k not in {"student_id", "semester", "status", "admission_date", "admision_sem"}
    }
=======

    actor_role = str(
        request.headers.get("X-Actor-Role")
        or request.data.get("role")
        or ""
    ).strip().lower()

    actor_id = str(
        request.headers.get("X-Actor-Id")
        or request.data.get("user_id")
        or ""
    ).strip()

    if actor_role == "student":
        if actor_id and actor_id.lower() != student.student_id.lower():
            return Response(
                {"detail": "You can only edit your own profile."},
                status=status.HTTP_403_FORBIDDEN,
            )
        allowed_student_fields = {"commute_time_mins", "self_study_hours_weekly"}
        data = {
            k: v for k, v in request.data.items()
            if k in allowed_student_fields
        }
    else:
        data = {
            k: v for k, v in request.data.items()
            if k not in {"student_id", "semester", "status", "admission_date", "admision_sem"}
        }

>>>>>>> origin/amit
    if "date_of_birth" in data and data["date_of_birth"] == "":
        data["date_of_birth"] = None

    serializer = StudentSerializer(student, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
<<<<<<< HEAD
=======

    _log_activity(
        text=f"Updated profile details for student {student.student_name} ({student.student_id})",
        category="Students",
        reference_id=student.student_id,
        request=request,
    )

>>>>>>> origin/amit
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
def promote_student(request, student_id):
    student = get_object_or_404(Student, pk=student_id)

    if (student.status or "").strip().lower() != "active":
        return Response(
            {"detail": "Only Active students can be promoted."},
            status=status.HTTP_400_BAD_REQUEST,
        )

<<<<<<< HEAD
    current_match = re.search(r"(\d+)", str(student.semester or ""))
    current_num = int(current_match.group(1)) if current_match else 0
=======
    current_num = _extract_semester_number(student.semester) or 0
>>>>>>> origin/amit
    if current_num >= 8:
        return Response(
            {"detail": "Student is already in the maximum semester (8th)."},
            status=status.HTTP_400_BAD_REQUEST,
        )

<<<<<<< HEAD
    previous_semester = _format_ordinal(current_num)
=======
>>>>>>> origin/amit
    next_semester = _step_semester(student.semester, +1)

    Student.objects.filter(pk=student.pk).update(
        semester=next_semester,
        status="Pending Fee",
    )
<<<<<<< HEAD
    # Mark this student as eligible for rollback until their new semester fee is approved
    cache.set(_promotion_cache_key(student.student_id), previous_semester, timeout=None)

    student.refresh_from_db()
=======
    student.refresh_from_db()

    _log_activity(
        text=f"Promoted {student.student_name} to {next_semester} semester (Pending Fee)",
        category="Students",
        reference_id=student.student_id,
        request=request,
    )

>>>>>>> origin/amit
    return Response(StudentSerializer(student).data, status=status.HTTP_200_OK)


@api_view(["POST"])
def approve_pending_fee(request, student_id):
    student = get_object_or_404(Student, pk=student_id)
<<<<<<< HEAD
    txn_id = (request.data.get("transaction_id") or "").strip()
=======
    txn_id = (request.data.get("transaction_id") or request.data.get("txn_id") or "").strip()
>>>>>>> origin/amit

    if not txn_id:
        return Response(
            {"ok": False, "reason": "Transaction ID is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

<<<<<<< HEAD
    txn = Transaction.objects.filter(transaction_id__iexact=txn_id).first()
=======
    txn = Transaction.objects.filter(txn_id__iexact=txn_id).first()
>>>>>>> origin/amit
    if not txn:
        return Response(
            {"ok": False, "reason": "Transaction ID not found."},
            status=status.HTTP_200_OK,
        )

<<<<<<< HEAD
    if (student.student_name or "").strip().lower() != (txn.student_name or "").strip().lower():
        return Response(
            {"ok": False, "reason": "Student name does not match the transaction record."},
=======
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
>>>>>>> origin/amit
            status=status.HTTP_200_OK,
        )

    today = timezone.localdate()
    cutoff = today - timedelta(days=30)
<<<<<<< HEAD
    if not txn.transaction_date or txn.transaction_date < cutoff or txn.transaction_date > today:
=======
    if not txn.date or txn.date < cutoff or txn.date > today:
>>>>>>> origin/amit
        return Response(
            {"ok": False, "reason": "Transaction date is not within the last 30 days."},
            status=status.HTTP_200_OK,
        )

    Student.objects.filter(pk=student.pk).update(status="Active")
<<<<<<< HEAD
    cache.delete(_promotion_cache_key(student.student_id))
    student.refresh_from_db()

=======
    student.refresh_from_db()

    _log_activity(
        text=f"Approved semester fee for {student.student_name} (Txn: {txn.txn_id})",
        category="Transactions",
        reference_id=txn.txn_id,
        request=request,
    )

>>>>>>> origin/amit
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

<<<<<<< HEAD
    previous_semester = cache.get(_promotion_cache_key(student.student_id))
    if not previous_semester:
        return Response(
            {
                "detail": "Newly admitted students cannot be reverted to a previous semester."
=======
    current_num = _extract_semester_number(student.semester) or 1
    admission_num = _extract_semester_number(student.admision_sem) or 1

<<<<<<< HEAD
    # Database-driven check: if current semester is same as or lower than admission semester,
    # this is a newly admitted student and cannot be reverted.
=======
>>>>>>> origin/amit
    if current_num <= admission_num:
        return Response(
            {
                "detail": (
                    f"You are a newly admitted student in {student.admision_sem or '1st'} semester, "
                    "so reverting to a previous semester is not allowed."
                )
>>>>>>> origin/amit
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

<<<<<<< HEAD
=======
    previous_semester = _format_ordinal(current_num - 1)

>>>>>>> origin/amit
    Student.objects.filter(pk=student.pk).update(
        semester=previous_semester,
        status="Active",
    )
<<<<<<< HEAD
    cache.delete(_promotion_cache_key(student.student_id))
    student.refresh_from_db()
=======
    student.refresh_from_db()

    _log_activity(
        text=f"Reverted {student.student_name} back to {previous_semester} semester",
        category="Students",
        reference_id=student.student_id,
        request=request,
    )

>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Translate the UI field names to the actual faculty table columns.
=======
>>>>>>> origin/amit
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
<<<<<<< HEAD
=======

    _log_activity(
        text=f"Added faculty member {faculty_member.teacher_name} ({faculty_member.department or 'General'})",
        category="Faculty",
        reference_id=faculty_member.faculty_id,
        request=request,
    )

>>>>>>> origin/amit
    return Response(
        FacultySerializer(faculty_member).data,
        status=status.HTTP_201_CREATED,
    )


<<<<<<< HEAD
=======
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
        request=request,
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

<<<<<<< HEAD
    # Extract STU_XXX if typed inline like "Priya Sen (STU_005)"
=======
>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Enforce single Semester Fee rule for the student's current semester
    if linked_student and current_sem is not None and requested_sem in (None, current_sem):
        if payment_type.lower() == "semester fee":
            # 1. Check past transaction history for this student_id and current semester
=======
    if linked_student and current_sem is not None and requested_sem in (None, current_sem):
        if payment_type.lower() == "semester fee":
>>>>>>> origin/amit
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
<<<<<<< HEAD
                # 2. Check student table status for current semester
=======
>>>>>>> origin/amit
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
        request=request,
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
        request=request,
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
        request=request,
    )

    return Response(TransactionSerializer(txn_obj).data, status=status.HTTP_200_OK)


>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Fallback for departments not listed above: use their initials.
=======
>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Current configured local timezone (Asia/Kolkata for this college app).
=======
>>>>>>> origin/amit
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
<<<<<<< HEAD
    if request.method == "GET":
        examinations = Examination.objects.all().order_by("exam_id")
        records = ExaminationSerializer(examinations, many=True).data
        # Status is calculated at request time; the MySQL table has no status column.
=======
    department_filter = str(request.query_params.get("department") or "").strip()
    raw_semester_filter = request.query_params.get("semester")

    if request.method == "GET":
        examinations = Examination.objects.all().order_by("exam_id")
        if department_filter:
            examinations = examinations.filter(department__iexact=department_filter)
        if raw_semester_filter not in (None, ""):
            sem_num = _extract_semester_number(raw_semester_filter)
            if sem_num is not None:
                examinations = examinations.filter(semester=sem_num)

        records = ExaminationSerializer(examinations, many=True).data
>>>>>>> origin/amit
        for exam, record in zip(examinations, records):
            record["status"] = _get_exam_status(exam.date, exam.time_slot)
        return Response(records)

<<<<<<< HEAD
    # The UI's Subject Code maps to the existing examination.exam_id column.
    data = {
        "department": str(request.data.get("department") or request.data.get("dept") or "").strip(),
=======
    raw_dept = (
        department_filter
        if department_filter
        else str(request.data.get("department") or request.data.get("dept") or "").strip()
    )

    data = {
        "department": raw_dept,
>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Subject codes are generated only on the server; ignore any client value.
=======
>>>>>>> origin/amit
    data["exam_id"] = _generate_exam_id(data["department"], semester_number)

    serializer = ExaminationSerializer(data=data)
    serializer.is_valid(raise_exception=True)

    with transaction.atomic():
        examination = serializer.save()

<<<<<<< HEAD
=======
    _log_activity(
        text=f"Scheduled {examination.subject} exam ({examination.department}, Sem {examination.semester}) on {examination.date}",
        category="Examinations",
        reference_id=examination.exam_id,
        request=request,
    )

>>>>>>> origin/amit
    response_data = ExaminationSerializer(examination).data
    response_data["status"] = _get_exam_status(examination.date, examination.time_slot)
    return Response(response_data, status=status.HTTP_201_CREATED)


<<<<<<< HEAD
=======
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
            request=request,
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
        request=request,
    )

    response_data = ExaminationSerializer(examination).data
    response_data["status"] = _get_exam_status(examination.date, examination.time_slot)
    return Response(response_data, status=status.HTTP_200_OK)


>>>>>>> origin/amit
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

<<<<<<< HEAD
=======
    _log_activity(
        text=f"Published new {notice.priority} priority notice: {notice.notice_topic}",
        category="Notices",
        reference_id=notice.notice_id,
        request=request,
    )

>>>>>>> origin/amit
    return Response(NoticeSerializer(notice).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
def notice_detail(request, notice_id):
    notice = get_object_or_404(Notice, pk=notice_id)
<<<<<<< HEAD
    notice.delete()
=======
    topic = notice.notice_topic
    notice.delete()

    _log_activity(
        text=f"Deleted notice: {topic}",
        category="Notices",
        reference_id=notice_id,
        request=request,
    )

>>>>>>> origin/amit
    return Response(status=status.HTTP_204_NO_CONTENT)


# ==========================================
<<<<<<< HEAD
# DASHBOARD OVERVIEW API
# ==========================================

@api_view(["GET"])
def dashboard_overview(request):

    # Real database counts
    total_students = Student.objects.count()

    total_faculty = Faculty.objects.count()

    # Transaction count will be connected after
    # adding your actual Transaction model.
    total_transactions = 0

    # The monthly graph requires the actual date
    # fields from your Student and Transaction models.
    monthly_data = []

=======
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

<<<<<<< HEAD
    # Find the earliest record date across Student.admission_date and Transaction.date
=======
>>>>>>> origin/amit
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

<<<<<<< HEAD
    # Build 6-month interval points from the first record's month up to today
=======
>>>>>>> origin/amit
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

<<<<<<< HEAD
        # Cumulative enrolled students up to this 6-month session checkpoint
=======
>>>>>>> origin/amit
        students_count = Student.objects.filter(
            Q(admission_date__lte=period_end) | Q(admission_date__isnull=True)
        ).count()

<<<<<<< HEAD
        # Transactions recorded during this 6-month session window
        # (include undated rows in the initial baseline bucket so real counts match)
=======
>>>>>>> origin/amit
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

>>>>>>> origin/amit
    return Response({
        "total_students": total_students,
        "total_faculty": total_faculty,
        "total_transactions": total_transactions,
        "monthly_data": monthly_data,
<<<<<<< HEAD
    })
=======
    })


# ==========================================
# ROLE-BASED LOGIN VERIFICATION API
# ==========================================

@api_view(["POST"])
def auth_login(request):
    role = str(request.data.get("role") or "").strip().lower()
    user_id = str(request.data.get("id") or "").strip()

    if role not in {"faculty", "student"}:
        return Response(
            {"detail": "Invalid role specified."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not user_id:
        label = "Faculty ID" if role == "faculty" else "Student ID"
        return Response(
            {"detail": f"{label} is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if role == "faculty":
        faculty_member = Faculty.objects.filter(faculty_id__iexact=user_id).first()
        if not faculty_member:
            return Response(
                {"detail": "Invalid Faculty ID. No matching record found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(
            {
                "role": "faculty",
                "user": FacultySerializer(faculty_member).data,
            },
            status=status.HTTP_200_OK,
        )

    student_member = Student.objects.filter(student_id__iexact=user_id).first()
    if not student_member:
        return Response(
            {"detail": "Invalid Student ID. No matching record found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(
        {
            "role": "student",
            "user": StudentSerializer(student_member).data,
        },
        status=status.HTTP_200_OK,
    )


# ==========================================
<<<<<<< HEAD
# ACADEMIC DETAILS (MARKS & INTERNSHIPS) API
=======
# ACADEMIC DETAILS (MARKS, INTERNSHIPS & PLACEMENT PROFILE) API
>>>>>>> origin/amit
# ==========================================

def _get_role_context(request):
    role = str(request.query_params.get("role") or request.data.get("role") or "").strip().lower()
    department = str(request.query_params.get("department") or request.data.get("department") or "").strip()
    user_id = str(request.query_params.get("user_id") or request.data.get("user_id") or "").strip()

    if role == "faculty" and not department and user_id:
        fac = Faculty.objects.filter(faculty_id__iexact=user_id).first()
        if fac and fac.department:
            department = fac.department.strip()

    return role, department, user_id


def _calculate_grade_and_status(total, maximum):
    if not maximum or maximum <= 0:
        return "F", "Fail"
    pct = (Decimal(total) / Decimal(maximum)) * Decimal("100")
    if pct >= 90:
        return "O", "Pass"
    if pct >= 80:
        return "A+", "Pass"
    if pct >= 70:
        return "A", "Pass"
    if pct >= 60:
        return "B+", "Pass"
    if pct >= 50:
        return "B", "Pass"
    if pct >= 40:
        return "C", "Pass"
    return "F", "Fail"


<<<<<<< HEAD
=======
def _validate_student_subject_semester(student, subject, semester):
    """Ensure subject belongs to student's department and semester is within student's range."""
    if not subject or not semester:
        return "Invalid subject or semester."

    student_dept = (student.department or "").strip().lower()
    subject_dept = (subject.department_name or "").strip().lower()
    if not student_dept or subject_dept != student_dept:
        return f"Subject {subject.subject_code} does not belong to {student.department or 'the student'} department."

    if subject.semester_id != semester.semester_id:
        return f"Subject {subject.subject_code} does not belong to the selected semester."

    current_sem_num = _extract_semester_number(student.semester) or 1
    admission_sem_num = _extract_semester_number(student.admision_sem) or 1
    if semester.semester_number < admission_sem_num or semester.semester_number > current_sem_num:
        return (
            f"Semester {semester.semester_number} is outside {student.student_name}'s "
            f"enrolled range ({admission_sem_num} to {current_sem_num})."
        )

    return None


>>>>>>> origin/amit
@api_view(["GET"])
def academic_metadata(request):
    role, department, user_id = _get_role_context(request)

<<<<<<< HEAD
    semesters = Semester.objects.all().order_by("semester_number")
=======
    semesters = Semester.objects.all().order_by("semester_number", "academic_year")
>>>>>>> origin/amit
    subjects = Subject.objects.select_related("semester").all().order_by("semester__semester_number", "subject_code")
    students = Student.objects.all().order_by("student_id")

    if role == "faculty":
        subjects = subjects.filter(department_name__iexact=department)
        students = students.filter(department__iexact=department)
    elif role == "student":
        stu = students.filter(student_id__iexact=user_id).first()
        students = students.filter(student_id__iexact=user_id)
        if stu and stu.department:
            subjects = subjects.filter(department_name__iexact=stu.department)

    student_list_data = [
        {
            "student_id": s.student_id,
            "student_name": s.student_name,
            "department": s.department or "",
            "semester": s.semester or "1st",
            "semester_number": _extract_semester_number(s.semester) or 1,
<<<<<<< HEAD
=======
            "admision_sem": s.admision_sem or "1st",
            "admision_sem_number": _extract_semester_number(s.admision_sem) or 1,
            "admission_date": s.admission_date.isoformat() if s.admission_date else None,
>>>>>>> origin/amit
        }
        for s in students
    ]

    return Response({
        "semesters": SemesterSerializer(semesters, many=True).data,
        "subjects": SubjectSerializer(subjects, many=True).data,
        "students": student_list_data,
    })


@api_view(["GET", "POST"])
def student_marks_list_create(request):
    role, department, user_id = _get_role_context(request)

    if request.method == "GET":
        qs = StudentMarks.objects.select_related("student", "subject", "semester").all()
        semester_id = request.query_params.get("semester_id")
        subject_id = request.query_params.get("subject_id")
        student_id = request.query_params.get("student_id")

        if role == "faculty":
            qs = qs.filter(student__department__iexact=department)
        elif role == "student":
            qs = qs.filter(student__student_id__iexact=user_id)
        elif role != "admin":
            return Response({"detail": "Unauthorized role."}, status=status.HTTP_403_FORBIDDEN)

        if semester_id:
            qs = qs.filter(semester_id=semester_id)
        if subject_id:
            qs = qs.filter(subject_id=subject_id)
        if student_id and role in {"admin", "faculty"}:
            qs = qs.filter(student__student_id__icontains=student_id)

        qs = qs.order_by("semester__semester_number", "student__student_id", "subject__subject_code")
        return Response(StudentMarksSerializer(qs, many=True).data)

    if role not in {"admin", "faculty"}:
        return Response({"detail": "Read-only access for students."}, status=status.HTTP_403_FORBIDDEN)

    data = request.data.copy()
    student = Student.objects.filter(student_id__iexact=str(data.get("student") or "").strip()).first()
    if not student:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    if role == "faculty" and (student.department or "").strip().lower() != department.lower():
        return Response({"detail": "You can only manage students in your own department."}, status=status.HTTP_403_FORBIDDEN)

<<<<<<< HEAD
=======
    subject = Subject.objects.select_related("semester").filter(pk=data.get("subject")).first()
    semester = Semester.objects.filter(pk=data.get("semester")).first()
    validation_error = _validate_student_subject_semester(student, subject, semester)
    if validation_error:
        return Response({"detail": validation_error}, status=status.HTTP_400_BAD_REQUEST)

>>>>>>> origin/amit
    data["student"] = student.student_id
    internal = Decimal(str(data.get("internal_marks") or 0))
    external = Decimal(str(data.get("external_marks") or 0))
    practical = Decimal(str(data.get("practical_marks") or 0))
    maximum = Decimal(str(data.get("maximum_marks") or 100))
    total = internal + external + practical
    grade, res_status = _calculate_grade_and_status(total, maximum)

    data["total_marks"] = total
    data["grade"] = data.get("grade") or grade
    data["result_status"] = data.get("result_status") or res_status

    serializer = StudentMarksSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    mark_obj = serializer.save()

    _log_activity(
        text=f"Added marks for {student.student_name} ({mark_obj.subject.subject_code}, Sem {mark_obj.semester.semester_number})",
        category="Academics",
        performed_by=role.title(),
        reference_id=student.student_id,
        request=request,
    )

    return Response(StudentMarksSerializer(mark_obj).data, status=status.HTTP_201_CREATED)


@api_view(["PUT", "PATCH", "DELETE"])
def student_marks_detail(request, marks_id):
    role, department, _ = _get_role_context(request)
    if role not in {"admin", "faculty"}:
        return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

    mark_obj = get_object_or_404(StudentMarks.objects.select_related("student", "subject", "semester"), pk=marks_id)

    if role == "faculty" and (mark_obj.student.department or "").strip().lower() != department.lower():
        return Response({"detail": "Department access restriction."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "DELETE":
        stu_name = mark_obj.student.student_name
        sub_code = mark_obj.subject.subject_code
        stu_id = mark_obj.student.student_id
        mark_obj.delete()
        _log_activity(
            text=f"Deleted marks for {stu_name} ({sub_code})",
            category="Academics",
            performed_by=role.title(),
            reference_id=stu_id,
            request=request,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)

    data = request.data.copy()
<<<<<<< HEAD
=======
    target_subject = (
        Subject.objects.select_related("semester").filter(pk=data["subject"]).first()
        if "subject" in data
        else mark_obj.subject
    )
    target_semester = (
        Semester.objects.filter(pk=data["semester"]).first()
        if "semester" in data
        else mark_obj.semester
    )
    validation_error = _validate_student_subject_semester(mark_obj.student, target_subject, target_semester)
    if validation_error:
        return Response({"detail": validation_error}, status=status.HTTP_400_BAD_REQUEST)

>>>>>>> origin/amit
    internal = Decimal(str(data.get("internal_marks", mark_obj.internal_marks)))
    external = Decimal(str(data.get("external_marks", mark_obj.external_marks)))
    practical = Decimal(str(data.get("practical_marks", mark_obj.practical_marks)))
    maximum = Decimal(str(data.get("maximum_marks", mark_obj.maximum_marks)))
    total = internal + external + practical
    grade, res_status = _calculate_grade_and_status(total, maximum)

    data["total_marks"] = total
    data["grade"] = data.get("grade") or grade
    data["result_status"] = data.get("result_status") or res_status

    serializer = StudentMarksSerializer(mark_obj, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    _log_activity(
        text=f"Updated marks for {mark_obj.student.student_name} ({mark_obj.subject.subject_code})",
        category="Academics",
        performed_by=role.title(),
        reference_id=mark_obj.student.student_id,
        request=request,
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
def student_internship_list_create(request):
    role, department, user_id = _get_role_context(request)

    if request.method == "GET":
        qs = StudentInternship.objects.select_related("student").all()
        if role == "faculty":
            qs = qs.filter(student__department__iexact=department)
        elif role == "student":
            qs = qs.filter(student__student_id__iexact=user_id)
        elif role != "admin":
            return Response({"detail": "Unauthorized role."}, status=status.HTTP_403_FORBIDDEN)

        student_id = request.query_params.get("student_id")
        if student_id and role in {"admin", "faculty"}:
            qs = qs.filter(student__student_id__icontains=student_id)

        qs = qs.order_by("-created_at", "-internship_id")
        return Response(StudentInternshipSerializer(qs, many=True).data)

    if role not in {"admin", "faculty"}:
        return Response({"detail": "Read-only access for students."}, status=status.HTTP_403_FORBIDDEN)

    data = request.data.copy()
    student = Student.objects.filter(student_id__iexact=str(data.get("student") or "").strip()).first()
    if not student:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    if role == "faculty" and (student.department or "").strip().lower() != department.lower():
        return Response({"detail": "You can only manage internships for your department."}, status=status.HTTP_403_FORBIDDEN)

    data["student"] = student.student_id
    if not data.get("start_date"):
        data["start_date"] = None
    if not data.get("end_date"):
        data["end_date"] = None

    serializer = StudentInternshipSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    intern_obj = serializer.save()

    _log_activity(
        text=f"Added internship at {intern_obj.company_name} for {student.student_name}",
        category="Academics",
        performed_by=role.title(),
        reference_id=student.student_id,
        request=request,
    )

    return Response(StudentInternshipSerializer(intern_obj).data, status=status.HTTP_201_CREATED)


@api_view(["PUT", "PATCH", "DELETE"])
def student_internship_detail(request, internship_id):
    role, department, _ = _get_role_context(request)
    if role not in {"admin", "faculty"}:
        return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

    obj = get_object_or_404(StudentInternship.objects.select_related("student"), pk=internship_id)

    if role == "faculty" and (obj.student.department or "").strip().lower() != department.lower():
        return Response({"detail": "Department access restriction."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "DELETE":
        comp = obj.company_name
        stu_name = obj.student.student_name
        stu_id = obj.student.student_id
        obj.delete()
        _log_activity(
            text=f"Deleted internship ({comp}) for {stu_name}",
            category="Academics",
            performed_by=role.title(),
            reference_id=stu_id,
            request=request,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)

    data = request.data.copy()
    if "start_date" in data and not data["start_date"]:
        data["start_date"] = None
    if "end_date" in data and not data["end_date"]:
        data["end_date"] = None

    serializer = StudentInternshipSerializer(obj, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    _log_activity(
        text=f"Updated internship ({obj.company_name}) for {obj.student.student_name}",
        category="Academics",
        performed_by=role.title(),
        reference_id=obj.student.student_id,
        request=request,
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


<<<<<<< HEAD
=======
@api_view(["GET", "POST"])
def student_placement_profile_list_create(request):
    role, department, user_id = _get_role_context(request)

    if request.method == "GET":
        qs = StudentPlacementProfile.objects.select_related("student").all()
        if role == "faculty":
            qs = qs.filter(student__department__iexact=department)
        elif role == "student":
            qs = qs.filter(student__student_id__iexact=user_id)
        elif role != "admin":
            return Response({"detail": "Unauthorized role."}, status=status.HTTP_403_FORBIDDEN)

        student_id = request.query_params.get("student_id")
        if student_id and role in {"admin", "faculty"}:
            qs = qs.filter(student__student_id__icontains=student_id)

        qs = qs.order_by("student__student_id")
        return Response(StudentPlacementProfileSerializer(qs, many=True).data)

    if role not in {"admin", "faculty"}:
        return Response({"detail": "Read-only access for students."}, status=status.HTTP_403_FORBIDDEN)

    data = request.data.copy()
    student = Student.objects.filter(student_id__iexact=str(data.get("student") or "").strip()).first()
    if not student:
        return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)

    if role == "faculty" and (student.department or "").strip().lower() != department.lower():
        return Response(
            {"detail": "You can only manage placement profiles for your department."},
            status=status.HTTP_403_FORBIDDEN,
        )

    data["student"] = student.student_id
    existing = StudentPlacementProfile.objects.filter(student=student).first()

    if existing:
        serializer = StudentPlacementProfileSerializer(existing, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        profile_obj = serializer.save(updated_at=timezone.now())
        _log_activity(
            text=f"Updated placement profile for {student.student_name} ({student.student_id})",
            category="Academics",
            performed_by=role.title(),
            reference_id=student.student_id,
            request=request,
        )
        return Response(StudentPlacementProfileSerializer(profile_obj).data, status=status.HTTP_200_OK)

    serializer = StudentPlacementProfileSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    profile_obj = serializer.save(updated_at=timezone.now())

    _log_activity(
        text=f"Created placement profile for {student.student_name} ({student.student_id})",
        category="Academics",
        performed_by=role.title(),
        reference_id=student.student_id,
        request=request,
    )

    return Response(StudentPlacementProfileSerializer(profile_obj).data, status=status.HTTP_201_CREATED)


@api_view(["PUT", "PATCH", "DELETE"])
def student_placement_profile_detail(request, profile_id):
    role, department, _ = _get_role_context(request)
    if role not in {"admin", "faculty"}:
        return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

    obj = get_object_or_404(StudentPlacementProfile.objects.select_related("student"), pk=profile_id)

    if role == "faculty" and (obj.student.department or "").strip().lower() != department.lower():
        return Response({"detail": "Department access restriction."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "DELETE":
        stu_name = obj.student.student_name
        stu_id = obj.student.student_id
        obj.delete()
        _log_activity(
            text=f"Deleted placement profile for {stu_name} ({stu_id})",
            category="Academics",
            performed_by=role.title(),
            reference_id=stu_id,
            request=request,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)

    data = request.data.copy()
    data.pop("student", None)

    serializer = StudentPlacementProfileSerializer(obj, data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save(updated_at=timezone.now())

    _log_activity(
        text=f"Updated placement profile for {obj.student.student_name} ({obj.student.student_id})",
        category="Academics",
        performed_by=role.title(),
        reference_id=obj.student.student_id,
        request=request,
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


>>>>>>> origin/amit
# ==========================================
# ATTENDANCE API
# ==========================================

@api_view(["GET", "POST"])
def attendance_sessions_view(request):
    role, department, _ = _get_role_context(request)
    if role != "faculty":
        return Response(
            {"detail": "Only faculty members can manage attendance sessions."},
            status=status.HTTP_403_FORBIDDEN,
        )

    if request.method == "GET":
        sessions = (
            AttendanceSession.objects.select_related("subject", "subject__semester")
            .filter(subject__department_name__iexact=department)
            .order_by("-session_date", "-lecture_number", "-attendance_session_id")
        )
        return Response(AttendanceSessionSerializer(sessions, many=True).data)

    subject_id = request.data.get("subject")
    subject = Subject.objects.filter(subject_id=subject_id, department_name__iexact=department).first()
    if not subject:
        return Response({"detail": "Subject not found in your department."}, status=status.HTTP_400_BAD_REQUEST)

    session_date = parse_date(str(request.data.get("session_date") or ""))
    if not session_date:
        return Response({"detail": "Valid session date is required."}, status=status.HTTP_400_BAD_REQUEST)

    records_payload = request.data.get("records", [])
    with transaction.atomic():
        session = AttendanceSession.objects.create(
            subject=subject,
            session_date=session_date,
            lecture_number=request.data.get("lecture_number") or 1,
            topic=str(request.data.get("topic") or "").strip(),
        )
        for item in records_payload:
            stu = Student.objects.filter(
                student_id__iexact=str(item.get("student_id") or "").strip(),
                department__iexact=department,
            ).first()
            if stu:
                AttendanceRecord.objects.update_or_create(
                    attendance_session=session,
                    student=stu,
                    defaults={
                        "attendance_status": item.get("attendance_status", "Present"),
                        "remarks": str(item.get("remarks") or "").strip(),
                    },
                )

    _log_activity(
        text=f"Recorded attendance for {subject.subject_code} ({department}) on {session.session_date}",
        category="Attendance",
        performed_by="Faculty",
        reference_id=str(session.attendance_session_id),
        request=request,
    )

    return Response(AttendanceSessionSerializer(session).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def attendance_session_records(request, session_id):
    role, department, _ = _get_role_context(request)
    if role != "faculty":
        return Response({"detail": "Faculty access only."}, status=status.HTTP_403_FORBIDDEN)

    records = (
        AttendanceRecord.objects.select_related("student")
        .filter(
            attendance_session_id=session_id,
            student__department__iexact=department,
        )
        .order_by("student__student_id")
    )

    data = [
        {
            "attendance_record_id": r.attendance_record_id,
            "student_id": r.student.student_id,
            "student_name": r.student.student_name,
            "attendance_status": r.attendance_status,
            "remarks": r.remarks or "",
        }
        for r in records
    ]
    return Response(data)


@api_view(["PUT", "PATCH"])
def attendance_session_update_records(request, session_id):
    role, department, _ = _get_role_context(request)
    if role != "faculty":
        return Response({"detail": "Faculty access only."}, status=status.HTTP_403_FORBIDDEN)

    session = AttendanceSession.objects.select_related("subject").filter(
        attendance_session_id=session_id,
        subject__department_name__iexact=department,
    ).first()
    if not session:
        return Response({"detail": "Session not found in your department."}, status=status.HTTP_404_NOT_FOUND)

    records_payload = request.data.get("records", [])
    with transaction.atomic():
        for item in records_payload:
            stu = Student.objects.filter(
                student_id__iexact=str(item.get("student_id") or "").strip(),
                department__iexact=department,
            ).first()
            if stu:
                AttendanceRecord.objects.update_or_create(
                    attendance_session=session,
                    student=stu,
                    defaults={
                        "attendance_status": item.get("attendance_status", "Present"),
                        "remarks": str(item.get("remarks") or "").strip(),
                    },
                )

    _log_activity(
        text=f"Updated attendance for {session.subject.subject_code} ({department}) on {session.session_date}",
        category="Attendance",
        performed_by="Faculty",
        reference_id=str(session.attendance_session_id),
        request=request,
    )

    return Response({"detail": "Attendance updated successfully."})


@api_view(["GET"])
def attendance_summary(request):
    role, department, user_id = _get_role_context(request)
    if role not in {"faculty", "student"}:
        return Response(
            {"detail": "Attendance module is restricted to faculty and students."},
            status=status.HTTP_403_FORBIDDEN,
        )

    semester_filter = request.query_params.get("semester")
    month_filter = str(request.query_params.get("month") or "").strip()

    if role == "student":
        students_qs = Student.objects.filter(student_id__iexact=user_id)
    else:
        students_qs = Student.objects.filter(department__iexact=department)

    students = list(students_qs.order_by("student_id"))

    if role == "faculty" and semester_filter:
        target_sem = _extract_semester_number(semester_filter)
        if target_sem is not None:
            students = [
                s for s in students
                if _extract_semester_number(s.semester) == target_sem
            ]

    student_ids = [s.student_id for s in students]

    base_records = AttendanceRecord.objects.select_related(
        "attendance_session",
        "attendance_session__subject",
        "attendance_session__subject__semester",
    ).filter(student__student_id__in=student_ids)

    if semester_filter:
        target_sem = _extract_semester_number(semester_filter)
        if target_sem is not None:
            base_records = base_records.filter(
                attendance_session__subject__semester__semester_number=target_sem
            )

    monthly_qs = (
        base_records.annotate(month=TruncMonth("attendance_session__session_date"))
        .values("student__student_id", "month")
        .annotate(
            total_classes=Count("attendance_record_id"),
            attended_classes=Count(
                "attendance_record_id",
                filter=Q(attendance_status__in=["Present", "Late"]),
            ),
        )
        .order_by("month")
    )

    monthly_map = {}
    for row in monthly_qs:
        sid = row["student__student_id"]
        m_str = row["month"].strftime("%Y-%m") if row["month"] else "Unknown"
        total = row["total_classes"]
        attended = row["attended_classes"]
        pct = round((attended / total) * 100, 1) if total > 0 else 0.0
        monthly_map.setdefault(sid, []).append({
            "month": m_str,
            "total_classes": total,
            "attended_classes": attended,
            "percentage": pct,
        })

    overall_qs = base_records.values("student__student_id").annotate(
        total_classes=Count("attendance_record_id"),
        attended_classes=Count(
            "attendance_record_id",
            filter=Q(attendance_status__in=["Present", "Late"]),
        ),
    )
    overall_map = {r["student__student_id"]: r for r in overall_qs}

    result = []
    for s in students:
        ov = overall_map.get(s.student_id, {"total_classes": 0, "attended_classes": 0})
        ov_total = ov["total_classes"]
        ov_att = ov["attended_classes"]
        ov_pct = round((ov_att / ov_total) * 100, 1) if ov_total > 0 else 0.0

        m_list = monthly_map.get(s.student_id, [])
        selected_month_pct = None
        if month_filter:
            match = next((m for m in m_list if m["month"] == month_filter), None)
            selected_month_pct = match["percentage"] if match else 0.0

        result.append({
            "student_id": s.student_id,
            "student_name": s.student_name,
            "department": s.department or "",
            "semester": s.semester or "1st",
            "semester_number": _extract_semester_number(s.semester) or 1,
            "overall_total": ov_total,
            "overall_attended": ov_att,
            "overall_percentage": ov_pct,
            "selected_month_percentage": selected_month_pct,
            "monthly_records": m_list,
        })

    return Response(result)
>>>>>>> origin/amit
