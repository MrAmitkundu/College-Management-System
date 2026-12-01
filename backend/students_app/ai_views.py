"""AI analytics API views using the trained models and existing college DB models."""
from pathlib import Path
from datetime import date
import joblib
import numpy as np
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Student, StudentMarks, AttendanceRecord, StudentPlacementProfile, StudentInternship

MODEL_DIR = Path(settings.BASE_DIR).parent / 'ai_ml' / 'trained'
_CACHE = {}
def model(name):
    path = MODEL_DIR / name
    if not path.exists():
        raise FileNotFoundError(f'Model file missing: {path}. Run python ai_ml/train_models.py first.')
    if name not in _CACHE: _CACHE[name] = joblib.load(path)
    return _CACHE[name]

def _attendance_pct(student):
    records = AttendanceRecord.objects.filter(student=student)
    total = records.count()
    present = records.filter(attendance_status__iexact='Present').count()
    return round(100 * present / total, 2) if total else 0.0

def _marks_context(student):
    qs = StudentMarks.objects.filter(student=student)
    total_max = sum(float(m.maximum_marks or 0) for m in qs)
    total_marks = sum(float(m.total_marks or 0) for m in qs)
    pct = round(total_marks / total_max * 100, 2) if total_max else 0.0
    return qs, pct

def _profile(student):
    profile = StudentPlacementProfile.objects.filter(student=student).first()
    return profile

def _age(student):
    if not student.date_of_birth: return 18
    today = date.today()
    return max(15, today.year - student.date_of_birth.year - ((today.month, today.day) < (student.date_of_birth.month, student.date_of_birth.day)))

def _student_prediction(student):
    marks, percentage = _marks_context(student)
    attendance = _attendance_pct(student)
    placement_profile = _profile(student)
    internships = StudentInternship.objects.filter(student=student).count()
    cgpa = float(student.semester or 0) if str(student.semester or '').replace('.', '', 1).isdigit() else 0.0
    # Estimate CGPA from percentage/recorded grades where possible; use 0 only if no marks data.
    current_gpa = round(percentage / 10, 2) if percentage else 0.0
    # Inputs are matched to the placement training dataset's feature names.
    placement_features = {
        'CGPA': current_gpa,
        'Internships': internships,
        'Projects': int(placement_profile.projects_count if placement_profile else 0),
        'Workshops/Certifications': int(placement_profile.workshops_certifications_count if placement_profile else 0),
        'AptitudeTestScore': float(placement_profile.aptitude_test_score if placement_profile and placement_profile.aptitude_test_score is not None else 50),
        'SoftSkillsRating': 3.0,
        'ExtracurricularActivities': 'Yes' if (placement_profile and placement_profile.extracurricular_count > 0) else 'No',
        'PlacementTraining': (placement_profile.placement_training if placement_profile else 'No'),
        'SSC_Marks': float(student.ssc_marks or 60),
        'HSC_Marks': float(student.hsc_marks or 60),
    }
    placement_pipeline = model('placement_model.pkl')
    placement_probability = 0.0
    classes = list(placement_pipeline.classes_)
    if hasattr(placement_pipeline, 'predict_proba'):
        probs = placement_pipeline.predict_proba([placement_features])[0]
        placement_probability = float(probs[classes.index('Placed')]) if 'Placed' in classes else float(np.max(probs))
    else:
        placement_probability = 100.0 if placement_pipeline.predict([placement_features])[0] == 'Placed' else 0.0

    # Academic dataset feature names. Use DB-derived features where available;
    # categorical codes are placeholders for missing profile data and are disclosed.
    academic_features = {
        'Age': _age(student),
        'Gender': 1 if str(student.gender or '').lower().startswith('m') else 0,
        'Ethnicity': 0,
        'ParentalEducation': 2,
        'StudyTimeWeekly': float(student.self_study_hours_weekly or 8),
        'Absences': max(0, marks.count() - AttendanceRecord.objects.filter(student=student, attendance_status__iexact='Present').count()),
        'Tutoring': 1 if str(student.tutoring or '').lower() in ('yes','1','true') else 0,
        'ParentalSupport': 2,
        'Extracurricular': 1 if (placement_profile and placement_profile.extracurricular_count > 0) else 0,
        'Sports': 1 if str(student.sports or '').lower() in ('yes','1','true') else 0,
        'Music': 0,
        'Volunteering': 0,
    }
    gpa_prediction = float(model('gpa_model.pkl').predict([academic_features])[0])
    risk_class = model('risk_model.pkl').predict([academic_features])[0]
    # GradeClass convention in the source dataset: 0 best, 4 worst.
    risk_map = {0: 'Safe', 1: 'Low Risk', 2: 'Moderate Risk', 3: 'High Risk', 4: 'Critical Risk'}
    risk_label = risk_map.get(int(float(risk_class)), 'Unknown')
    return {
        'studentId': student.student_id, 'name': student.student_name,
        'department': student.department, 'semester': student.semester,
        'attendancePercentage': attendance, 'currentPercentage': percentage,
        'placementProbability': round(placement_probability * 100 if placement_probability <= 1 else placement_probability, 2),
        'placementPredictedClass': 'Placed' if placement_probability >= 0.5 else 'NotPlaced',
        'predictedGPA': round(gpa_prediction, 2), 'predictedGradeClass': float(risk_class),
        'academicRisk': risk_label, 'internships': internships,
        'featureNotes': 'Several model inputs (soft skills, parental support, ethnicity, sleep, weather) are proxy/default values because the database does not currently store them.'
    }

# Current project login supplies identity through X-Actor headers; these are not
# authenticated credentials. Do NOT treat header-based access as production security.
def _actor(request):
    return (request.headers.get('X-Actor-Role','').lower(), request.headers.get('X-Actor-Id',''))

@api_view(['GET'])
def ai_student(request, student_id=None):
    role, actor_id = _actor(request)
    requested = student_id or actor_id
    if role == 'student' and requested.lower() != actor_id.lower():
        return Response({'detail':'Students can only access their own analytics.'}, status=403)
    if role not in ('admin','faculty','student'):
        return Response({'detail':'Role header required.'}, status=403)
    student = Student.objects.filter(student_id__iexact=requested).first()
    if not student: return Response({'detail':'Student not found.'}, status=404)
    if role == 'faculty' and actor_id:
        # Current Faculty model does not encode assigned-student access scope;
        # departmental access is limited to the faculty department here.
        from .models import Faculty
        faculty = Faculty.objects.filter(faculty_id__iexact=actor_id).first()
        if not faculty or (faculty.department or '').lower() != (student.department or '').lower():
            return Response({'detail':'Faculty may only view their department.'}, status=403)
    try: return Response(_student_prediction(student))
    except Exception as exc: return Response({'detail':str(exc)}, status=500)

@api_view(['GET'])
def ai_college_summary(request):
    role, actor_id = _actor(request)
    if role not in ('admin','faculty'): return Response({'detail':'Admin or faculty role required.'}, status=403)
    students = Student.objects.all()
    if role == 'faculty':
        from .models import Faculty
        faculty = Faculty.objects.filter(faculty_id__iexact=actor_id).first()
        if not faculty: return Response({'detail':'Faculty not found.'}, status=403)
        students = students.filter(department=faculty.department)
    results=[]
    for student in students:
        try: results.append(_student_prediction(student))
        except Exception: continue
    if not results: return Response({'totalStudents':0,'departmentForecasts':[],'predictions':[]})
    by_dept={}
    for item in results:
        dept=item.get('department') or 'Unassigned'; by_dept.setdefault(dept,[]).append(item)
    departments=[]
    for dept,items in by_dept.items():
        departments.append({'department':dept,'students':len(items),'avgPlacementProbability':round(sum(i['placementProbability'] for i in items)/len(items),2),'avgAttendance':round(sum(i['attendancePercentage'] for i in items)/len(items),2),'avgPredictedGPA':round(sum(i['predictedGPA'] for i in items)/len(items),2),'riskCount':sum(i['academicRisk'] in ('High Risk','Critical Risk') for i in items)})
    return Response({'totalStudents':len(results),'avgPlacementProbability':round(sum(i['placementProbability'] for i in results)/len(results),2),'avgAttendance':round(sum(i['attendancePercentage'] for i in results)/len(results),2),'avgPredictedGPA':round(sum(i['predictedGPA'] for i in results)/len(results),2),'riskCount':sum(i['academicRisk'] in ('High Risk','Critical Risk') for i in results),'departmentForecasts':departments,'predictions':results})
