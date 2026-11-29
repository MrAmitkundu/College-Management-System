from django.core.cache import cache
from django.utils import timezone
from django.utils.timesince import timesince
from rest_framework import serializers
from .models import (
    Student,
    Transaction,
    Faculty,
    Examination,
    Notice,
    RecentActivity,
)


def _promotion_cache_key(student_id):
    return f"student_promoted_from:{student_id}"


class StudentSerializer(serializers.ModelSerializer):
    can_revert = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = '__all__'
        # The API generates student_id and controls status. Semester is user-selectable.
        read_only_fields = ['student_id', 'status', 'can_revert']

    def get_can_revert(self, obj):
        is_pending = (obj.status or "").strip().lower() == "pending fee"
        if not is_pending:
            return False
        previous_semester = cache.get(_promotion_cache_key(obj.student_id))
        return bool(previous_semester)


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'


class FacultySerializer(serializers.ModelSerializer):
    class Meta:
        model = Faculty
        fields = '__all__'
        read_only_fields = ['faculty_id']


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