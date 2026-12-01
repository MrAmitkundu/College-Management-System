<<<<<<< HEAD
from django.urls import path
from . import views

urlpatterns = [
=======

from django.urls import path
from . import views
from . import ai_views
>>>>>>> origin/amit

urlpatterns = [
    # Authentication API
    path("auth/login/", views.auth_login, name="auth-login"),

>>>>>>> origin/amit
    # Student API
    path("student/", views.student_list, name="student-list"),
    path("departments/", views.department_list, name="department-list"),
    path("student/<str:student_id>/edit/", views.edit_student, name="student-edit"),
    path("student/<str:student_id>/promote/", views.promote_student, name="student-promote"),
    path("student/<str:student_id>/approve-fee/", views.approve_pending_fee, name="student-approve-fee"),
    path("student/<str:student_id>/revert-semester/", views.revert_semester, name="student-revert-semester"),

    # Faculty API
    path("faculty/", views.faculty_list, name="faculty-list"),
<<<<<<< HEAD

    # Examination API
    path("examination/", views.examination_list, name="examination-list"),
=======
    path("faculty/<str:faculty_id>/edit/", views.edit_faculty, name="faculty-edit"),

    # Transaction API
    path("transaction/", views.transaction_list, name="transaction-list"),
    path("transaction/<str:txn_id>/", views.transaction_detail, name="transaction-detail"),
    path("transaction/<str:txn_id>/approve/", views.approve_transaction, name="transaction-approve"),

    # Examination API
    path("examination/", views.examination_list, name="examination-list"),
    path("examination/<str:exam_id>/", views.examination_detail, name="examination-detail"),
>>>>>>> origin/amit

    # Notice API
    path("notice/", views.notice_list, name="notice-list"),
    path("notice/<int:notice_id>/", views.notice_detail, name="notice-detail"),

<<<<<<< HEAD
=======
    # Recent Activities API
    path("activities/", views.activity_list, name="activity-list"),

>>>>>>> origin/amit
    # Dashboard Overview API
    path(
        "dashboard/overview/",
        views.dashboard_overview,
        name="dashboard-overview"
    ),
<<<<<<< HEAD
]
=======

<<<<<<< HEAD
    # Academic Details (Marks & Internships) API
=======
    # Academic Details (Marks, Internships & Placement Profile) API
>>>>>>> origin/amit
    path("academics/metadata/", views.academic_metadata, name="academic-metadata"),
    path("academics/marks/", views.student_marks_list_create, name="student-marks-list-create"),
    path("academics/marks/<int:marks_id>/", views.student_marks_detail, name="student-marks-detail"),
    path("academics/internships/", views.student_internship_list_create, name="student-internship-list-create"),
    path("academics/internships/<int:internship_id>/", views.student_internship_detail, name="student-internship-detail"),
<<<<<<< HEAD
=======
    path("academics/placement-profiles/", views.student_placement_profile_list_create, name="student-placement-profile-list-create"),
    path("academics/placement-profiles/<int:profile_id>/", views.student_placement_profile_detail, name="student-placement-profile-detail"),
>>>>>>> origin/amit

    # Attendance API
    path("attendance/sessions/", views.attendance_sessions_view, name="attendance-sessions"),
    path("attendance/sessions/<int:session_id>/records/", views.attendance_session_records, name="attendance-session-records"),
    path("attendance/sessions/<int:session_id>/update/", views.attendance_session_update_records, name="attendance-session-update"),
    path("attendance/summary/", views.attendance_summary, name="attendance-summary"),
<<<<<<< HEAD
]
=======

    # ========================================================
    # AI PREDICTION API
    # ========================================================

    # Individual student AI predictions
    path(
        "ai/student/<str:student_id>/",
        ai_views.ai_student,
        name="ai-student"
    ),

    # College / Faculty AI summary
    path(
        "ai/summary/",
        ai_views.ai_college_summary,
        name="ai-summary"
    ),
]
>>>>>>> origin/amit
