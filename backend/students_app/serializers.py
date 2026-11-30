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
)


def _extract_sem_number(value, default=1):
    match = re.search(r"(\d+)", str(value or ""))
    return int(match.group(1)) if match else default


class StudentSerializer(serializers.ModelSerializer):
    can_revert = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = '__all__'
        # The API generates student_id and controls status, admission_date, and admision_sem.
        read_only_fields = ['student_id', 'status', 'admission_date', 'admision_sem', 'can_revert']

    def get_can_revert(self, obj):
        is_pending = (obj.status or "").strip().lower() == "pending fee"
        if not is_pending:
            return False

        current_num = _extract_sem_number(obj.semester, default=1)
        admission_num = _extract_sem_number(obj.admision_sem, default=1)

        # True only if the student has been promoted higher than their admission semester
        return current_num > admission_num


class FacultySerializer(serializers.ModelSerializer):
    class Meta:
        model = Faculty
        fields = '__all__'
        read_only_fields = ['faculty_id']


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


class ExaminationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Examination
        fields = '__all__'


class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = '__all__'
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