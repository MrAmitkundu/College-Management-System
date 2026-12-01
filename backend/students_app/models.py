from django.db import models

<<<<<<< HEAD
=======

>>>>>>> origin/amit
# Create your models here.
class Student(models.Model):
    student_id = models.CharField(primary_key=True, max_length=20)
    student_name = models.CharField(max_length=100)
    guardian_name = models.CharField(max_length=100, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    email = models.CharField(max_length=100, blank=True, null=True)
    blood_group = models.CharField(max_length=5, blank=True, null=True)
    department = models.CharField(max_length=100, blank=True, null=True)
    semester = models.CharField(max_length=10, blank=True, null=True)
<<<<<<< HEAD
    status = models.CharField(max_length=20, blank=True, null=True)
=======
    admision_sem = models.CharField(max_length=10, blank=True, null=True)
    status = models.CharField(max_length=20, blank=True, null=True)
    admission_date = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, null=True)
    parent_education = models.CharField(max_length=100, blank=True, null=True)
    internet_access = models.CharField(max_length=20, blank=True, null=True)
    hostel_resident = models.IntegerField(blank=True, null=True)
    commute_time_mins = models.PositiveIntegerField(blank=True, null=True)
    self_study_hours_weekly = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    tutoring = models.CharField(max_length=10, blank=True, null=True)
    sports = models.CharField(max_length=10, blank=True, null=True)
    ssc_marks = models.DecimalField(db_column='SSC marks', max_digits=5, decimal_places=2, blank=True, null=True)
    hsc_marks = models.DecimalField(db_column='HSC marks', max_digits=5, decimal_places=2, blank=True, null=True)
>>>>>>> origin/amit

    class Meta:
        managed = False
        db_table = 'student'


<<<<<<< HEAD
class Transaction(models.Model):
    transaction_id = models.CharField(primary_key=True, max_length=50)
    student_name = models.CharField(max_length=100)
    transaction_date = models.DateField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'transaction'


=======
>>>>>>> origin/amit
class Faculty(models.Model):
    faculty_id = models.CharField(primary_key=True, max_length=20)
    teacher_name = models.CharField(max_length=100)
    department = models.CharField(max_length=100, blank=True, null=True)
    designation = models.CharField(max_length=50, blank=True, null=True)
    email = models.CharField(max_length=100, blank=True, null=True)
    phone_number = models.CharField(max_length=15, blank=True, null=True)

    class Meta:
        managed = False
<<<<<<< HEAD
        db_table = 'faculty'    


=======
        db_table = 'faculty'


class Transaction(models.Model):
    txn_id = models.CharField(primary_key=True, max_length=20)
    student_name = models.CharField(max_length=100, blank=True, null=True)
    student = models.ForeignKey('Student', models.DO_NOTHING, blank=True, null=True)
    payment_type = models.CharField(max_length=50, blank=True, null=True)
    semester = models.IntegerField(blank=True, null=True)
    date = models.DateField(blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    payment_status = models.CharField(max_length=30, blank=True, null=True)
    department = models.CharField(max_length=50, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'transaction'

>>>>>>> origin/amit

class Examination(models.Model):
    exam_id = models.CharField(primary_key=True, max_length=20)
    department = models.CharField(max_length=100, blank=True, null=True)
    subject = models.CharField(max_length=100, blank=True, null=True)
    semester = models.IntegerField(blank=True, null=True)
    date = models.DateField(blank=True, null=True)
    room = models.CharField(max_length=50, blank=True, null=True)
    time_slot = models.CharField(max_length=50, blank=True, null=True)

    class Meta:
        managed = False
<<<<<<< HEAD
        db_table = 'examination' 

=======
        db_table = 'examination'
>>>>>>> origin/amit


class Notice(models.Model):
    notice_id = models.IntegerField(primary_key=True)
    notice_topic = models.CharField(max_length=200, blank=True, null=True)
    notice_description = models.TextField(blank=True, null=True)
    priority = models.CharField(max_length=6, blank=True, null=True)
    date = models.DateField(blank=True, null=True)

    class Meta:
        managed = False
<<<<<<< HEAD
        db_table = 'notice'
=======
        db_table = 'notice'


class RecentActivity(models.Model):
    activity_id = models.AutoField(primary_key=True)
    text = models.CharField(max_length=255)
    category = models.CharField(max_length=20, default='General')
    performed_by = models.CharField(max_length=100, blank=True, null=True)
    reference_id = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'recent_activities'


class Semester(models.Model):
    semester_id = models.AutoField(primary_key=True)
    semester_number = models.IntegerField(unique=True)
    semester_name = models.CharField(max_length=50)
    academic_year = models.CharField(max_length=20)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'semester'


class Subject(models.Model):
    subject_id = models.AutoField(primary_key=True)
    subject_code = models.CharField(max_length=30, unique=True)
    subject_name = models.CharField(max_length=150)
    department_name = models.CharField(max_length=100)
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE, db_column='semester_id')
    credits = models.DecimalField(max_digits=4, decimal_places=2, default=0)

    class Meta:
        managed = False
        db_table = 'subject'


class StudentMarks(models.Model):
    marks_id = models.BigAutoField(primary_key=True)
    student = models.ForeignKey('Student', on_delete=models.CASCADE, db_column='student_id', to_field='student_id')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, db_column='subject_id')
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE, db_column='semester_id')
    internal_marks = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    external_marks = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    practical_marks = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    total_marks = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    maximum_marks = models.DecimalField(max_digits=6, decimal_places=2, default=100)
    grade = models.CharField(max_length=5, null=True, blank=True)
    result_status = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'student_marks'
        unique_together = (('student', 'subject', 'semester'),)


class AttendanceSession(models.Model):
    attendance_session_id = models.BigAutoField(primary_key=True)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, db_column='subject_id')
    session_date = models.DateField()
    lecture_number = models.IntegerField(null=True, blank=True)
    topic = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'attendance_session'


class AttendanceRecord(models.Model):
    attendance_record_id = models.BigAutoField(primary_key=True)
    student = models.ForeignKey('Student', on_delete=models.CASCADE, db_column='student_id', to_field='student_id')
    attendance_session = models.ForeignKey(AttendanceSession, on_delete=models.CASCADE, db_column='attendance_session_id')
    attendance_status = models.CharField(max_length=10, default='Present')
    remarks = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'attendance_record'
        unique_together = (('attendance_session', 'student'),)


class StudentInternship(models.Model):
    internship_id = models.BigAutoField(primary_key=True)
    student = models.ForeignKey('Student', on_delete=models.CASCADE, db_column='student_id', to_field='student_id')
    company_name = models.CharField(max_length=150)
    internship_title = models.CharField(max_length=150, null=True, blank=True)
    internship_type = models.CharField(max_length=10, default='Unpaid')
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    stipend = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    location = models.CharField(max_length=150, null=True, blank=True)
    internship_mode = models.CharField(max_length=10, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    certificate_status = models.CharField(max_length=30, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
<<<<<<< HEAD
        db_table = 'student_internship'
=======
        db_table = 'student_internship'


class StudentPlacementProfile(models.Model):
    placement_profile_id = models.BigAutoField(primary_key=True)
    student = models.OneToOneField('Student', on_delete=models.CASCADE, db_column='student_id', to_field='student_id')
    projects_count = models.IntegerField(default=0)
    workshops_certifications_count = models.IntegerField(default=0)
    aptitude_test_score = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    extracurricular_count = models.IntegerField(default=0)
    placement_training = models.CharField(max_length=11, default='No')
    updated_at = models.DateTimeField(auto_now=True, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'student_placement_profile'
>>>>>>> origin/amit
