<<<<<<< HEAD
from django.core.cache import cache
from rest_framework import serializers
from .models import Student, Transaction, Faculty, Examination, Notice


def _promotion_cache_key(student_id):
    return f"student_promoted_from:{student_id}"
=======
import re
from django.utils import timezone
from django.utils.timesince import timesince
from rest_framework import serializers
from .models import (
    Student,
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


def _extract_sem_number(value, default=1):
    match = re.search(r"(\d+)", str(value or ""))
    return int(match.group(1)) if match else default
>>>>>>> origin/amit


class StudentSerializer(serializers.ModelSerializer):
    can_revert = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = '__all__'
<<<<<<< HEAD
        # The API generates student_id and controls status. Semester is user-selectable.
        read_only_fields = ['student_id', 'status', 'can_revert']
=======
        read_only_fields = ['student_id', 'status', 'admission_date', 'admision_sem', 'can_revert']

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, "copy") else dict(data)

        for num_field in ("commute_time_mins", "self_study_hours_weekly", "ssc_marks", "hsc_marks"):
            if num_field in mutable and mutable[num_field] == "":
                mutable[num_field] = None

        if "hostel_resident" in mutable:
            val = mutable["hostel_resident"]
            if val in ("", None):
                mutable["hostel_resident"] = None
            elif isinstance(val, bool):
                mutable["hostel_resident"] = 1 if val else 0
            elif str(val).strip().lower() in {"1", "true", "yes"}:
                mutable["hostel_resident"] = 1
            elif str(val).strip().lower() in {"0", "false", "no"}:
                mutable["hostel_resident"] = 0

        for yn_field in ("internet_access", "tutoring", "sports"):
            if yn_field in mutable and mutable[yn_field] is not None:
                val = str(mutable[yn_field]).strip().lower()
                if val in {"yes", "true", "1"}:
                    mutable[yn_field] = "Yes"
                elif val in {"no", "false", "0"}:
                    mutable[yn_field] = "No"
                elif val == "":
                    mutable[yn_field] = None

        return super().to_internal_value(mutable)
>>>>>>> origin/amit

>>>>>>> origin/amit
    def get_can_revert(self, obj):
        is_pending = (obj.status or "").strip().lower() == "pending fee"
        if not is_pending:
            return False
<<<<<<< HEAD
        previous_semester = cache.get(_promotion_cache_key(obj.student_id))
        return bool(previous_semester)


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'
=======

        current_num = _extract_sem_number(obj.semester, default=1)
        admission_num = _extract_sem_number(obj.admision_sem, default=1)
<<<<<<< HEAD

        # True only if the student has been promoted higher than their admission semester
=======
>>>>>>> origin/amit
        return current_num > admission_num
>>>>>>> origin/amit


class FacultySerializer(serializers.ModelSerializer):
    class Meta:
        model = Faculty
        fields = '__all__'
        read_only_fields = ['faculty_id']


<<<<<<< HEAD
=======
class TransactionSerializer(serializers.ModelSerializer):
    student_id = serializers.CharField(source='student.student_id', read_only=True, allow_null=True)

    class Meta:
        model = Transaction
        fields = [
            'txn_id',
            'student_name',
            'student',
            'student_id',
            'payment_type',
            'semester',
            'date',
            'amount',
            'payment_status',
            'department',
        ]
        read_only_fields = ['txn_id', 'date']


>>>>>>> origin/amit
class ExaminationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Examination
        fields = '__all__'


class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = '__all__'
<<<<<<< HEAD
        read_only_fields = ['notice_id', 'date']
=======
        read_only_fields = ['notice_id', 'date']


class RecentActivitySerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source='activity_id', read_only=True)
    time = serializers.SerializerMethodField()

    class Meta:
        model = RecentActivity
        fields = [
            'id',
            'activity_id',
            'text',
            'category',
            'performed_by',
            'reference_id',
            'created_at',
            'time',
        ]

    def get_time(self, obj):
        if not obj.created_at:
            return 'Just now'
        now = timezone.now()
        created = obj.created_at
        if timezone.is_naive(created):
            created = timezone.make_aware(created, timezone.get_current_timezone())
        diff = now - created
        if diff.total_seconds() < 60:
            return 'Just now'
        if diff.days < 7:
            first_unit = timesince(created, now).split(',')[0]
            return f"{first_unit} ago"
        return timezone.localtime(created).strftime('%d %b %Y')


class SemesterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semester
        fields = '__all__'


class SubjectSerializer(serializers.ModelSerializer):
    semester_number = serializers.IntegerField(source='semester.semester_number', read_only=True)
    semester_name = serializers.CharField(source='semester.semester_name', read_only=True)

    class Meta:
        model = Subject
        fields = [
            'subject_id',
            'subject_code',
            'subject_name',
            'department_name',
            'semester',
            'semester_number',
            'semester_name',
            'credits',
        ]


class StudentMarksSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.student_name', read_only=True)
    student_department = serializers.CharField(source='student.department', read_only=True)
    subject_code = serializers.CharField(source='subject.subject_code', read_only=True)
    subject_name = serializers.CharField(source='subject.subject_name', read_only=True)
    semester_number = serializers.IntegerField(source='semester.semester_number', read_only=True)
    semester_name = serializers.CharField(source='semester.semester_name', read_only=True)

    class Meta:
        model = StudentMarks
        fields = [
            'marks_id',
            'student',
            'student_name',
            'student_department',
            'subject',
            'subject_code',
            'subject_name',
            'semester',
            'semester_number',
            'semester_name',
            'internal_marks',
            'external_marks',
            'practical_marks',
            'total_marks',
            'maximum_marks',
            'grade',
            'result_status',
        ]


class StudentInternshipSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.student_name', read_only=True)
    student_department = serializers.CharField(source='student.department', read_only=True)

    class Meta:
        model = StudentInternship
        fields = [
            'internship_id',
            'student',
            'student_name',
            'student_department',
            'company_name',
            'internship_title',
            'internship_type',
            'start_date',
            'end_date',
            'stipend',
            'location',
            'internship_mode',
            'description',
            'certificate_status',
            'created_at',
        ]


<<<<<<< HEAD
=======
class StudentPlacementProfileSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.student_name', read_only=True)
    student_department = serializers.CharField(source='student.department', read_only=True)
    student_semester = serializers.CharField(source='student.semester', read_only=True)

    class Meta:
        model = StudentPlacementProfile
        fields = [
            'placement_profile_id',
            'student',
            'student_name',
            'student_department',
            'student_semester',
            'projects_count',
            'workshops_certifications_count',
            'aptitude_test_score',
            'extracurricular_count',
            'placement_training',
            'updated_at',
        ]
        read_only_fields = ['placement_profile_id', 'updated_at']

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, "copy") else dict(data)
        if "aptitude_test_score" in mutable and mutable["aptitude_test_score"] == "":
            mutable["aptitude_test_score"] = None
        for int_field in ("projects_count", "workshops_certifications_count", "extracurricular_count"):
            if int_field in mutable and mutable[int_field] in ("", None):
                mutable[int_field] = 0
        if "placement_training" in mutable and not str(mutable["placement_training"]).strip():
            mutable["placement_training"] = "No"
        return super().to_internal_value(mutable)


>>>>>>> origin/amit
class AttendanceSessionSerializer(serializers.ModelSerializer):
    subject_code = serializers.CharField(source='subject.subject_code', read_only=True)
    subject_name = serializers.CharField(source='subject.subject_name', read_only=True)
    department_name = serializers.CharField(source='subject.department_name', read_only=True)
    semester_number = serializers.IntegerField(source='subject.semester.semester_number', read_only=True)

    class Meta:
        model = AttendanceSession
        fields = [
            'attendance_session_id',
            'subject',
            'subject_code',
            'subject_name',
            'department_name',
            'semester_number',
            'session_date',
            'lecture_number',
            'topic',
        ]
>>>>>>> origin/amit
