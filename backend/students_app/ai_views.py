"""AI analytics API views using trained ML models and college DB records."""
from datetime import date
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    AttendanceRecord,
    Faculty,
    Student,
    StudentInternship,
    StudentMarks,
    StudentPlacementProfile,
)

MODEL_DIR = Path(settings.BASE_DIR).parent / "ai_ml" / "trained"
_CACHE = {}


def get_model(name):
    path = MODEL_DIR / name
    if not path.exists():
        raise FileNotFoundError(
            f"Model file missing: {path}. Run `python ai_ml/train_models.py` first."
        )
    if name not in _CACHE:
        _CACHE[name] = joblib.load(path)
    return _CACHE[name]


def _attendance_stats(student):
    records = AttendanceRecord.objects.filter(student=student)
    total = records.count()
    present = records.filter(attendance_status__in=["Present", "Late"]).count()
    absent = records.filter(attendance_status__iexact="Absent").count()
    pct = round(100.0 * present / total, 2) if total else 0.0
    return {
        "total": total,
        "present": present,
        "absent": absent,
        "percentage": pct,
    }


def _marks_stats(student):
    qs = StudentMarks.objects.filter(student=student)
    total_max = sum(float(m.maximum_marks or 0) for m in qs)
    total_marks = sum(float(m.total_marks or 0) for m in qs)
    pct = round(100.0 * total_marks / total_max, 2) if total_max else 0.0
    passed = qs.filter(result_status__iexact="Pass").count()
    failed = qs.filter(result_status__iexact="Fail").count()
    return {
        "subjectsCount": qs.count(),
        "passedSubjects": passed,
        "failedSubjects": failed,
        "percentage": pct,
        "cgpa10": round(pct / 10.0, 2) if pct else 0.0,
    }


def _age(student):
    if not student.date_of_birth:
        return 19
    today = date.today()
    return max(
        16,
        today.year
        - student.date_of_birth.year
        - ((today.month, today.day) < (student.date_of_birth.month, student.date_of_birth.day)),
    )


def _normalize_gender_attendance(gender):
    g = str(gender or "").strip().lower()
    if g.startswith("f"):
        return "female"
    if g.startswith("m"):
        return "male"
    return "other"


def _normalize_gender_academic(gender):
    g = str(gender or "").strip().lower()
    # Student_performance_data _.csv convention: 0 = Male, 1 = Female
    return 1 if g.startswith("f") else 0


def _normalize_parent_edu_text(parent_edu):
    s = str(parent_edu or "").strip().lower()
    if not s:
        return "graduate"
    if "no" in s or "none" in s:
        return "no formal"
    if "high" in s:
        return "high school"
    if "post" in s or "master" in s:
        return "post graduate"
    if "phd" in s or "doctor" in s:
        return "phd"
    return "graduate"


def _normalize_parent_edu_code(parent_edu):
    # Student_performance_data _.csv convention: 0=None, 1=High School, 2=Some College/Grad, 3=Bachelor/PG, 4=Higher/PhD
    s = str(parent_edu or "").strip().lower()
    if "no" in s or "none" in s:
        return 0
    if "high" in s:
        return 1
    if "post" in s or "master" in s:
        return 3
    if "phd" in s or "doctor" in s:
        return 4
    return 2


def _yes_no_lower(val, default="yes"):
    if val is None or str(val).strip() == "":
        return default
    s = str(val).strip().lower()
    return "yes" if s in {"yes", "1", "true"} else "no"


def _yes_no_title(val, default="No"):
    return "Yes" if _yes_no_lower(val, default.lower()) == "yes" else "No"


def _yes_no_int(val, default=0):
    if val is None or str(val).strip() == "":
        return default
    s = str(val).strip().lower()
    return 1 if s in {"yes", "1", "true"} else 0


def _predict_placement_prob(pipeline, features_dict):
    df = pd.DataFrame([features_dict])
    classes = list(pipeline.classes_)
    if hasattr(pipeline, "predict_proba"):
        probs = pipeline.predict_proba(df)[0]
        if "Placed" in classes:
            prob = float(probs[classes.index("Placed")])
        else:
            prob = float(np.max(probs))
        return round(prob * 100.0, 2)
    pred = pipeline.predict(df)[0]
    return 100.0 if str(pred).strip() == "Placed" else 0.0


def _predict_attendance_prob(pipeline, features_dict):
    df = pd.DataFrame([features_dict])
    classes = [int(float(c)) for c in pipeline.classes_]
    if hasattr(pipeline, "predict_proba"):
        probs = pipeline.predict_proba(df)[0]
        if 1 in classes:
            prob = float(probs[classes.index(1)])
        else:
            prob = float(np.max(probs))
        return round(prob * 100.0, 2)
    pred = int(float(pipeline.predict(df)[0]))
    return 100.0 if pred == 1 else 0.0


def _placement_tier(prob):
    if prob >= 75:
        return "Industry Ready"
    if prob >= 50:
        return "Competitive"
    if prob >= 30:
        return "Developing"
    return "Needs Upskilling"


def _build_insights_and_simulations(
    student,
    att_stats,
    marks_stats,
    internships,
    placement_profile,
    placement_features,
    placement_prob,
    placement_pipeline,
    attendance_propensity,
    academic_features,
    predicted_gpa,
    gpa_pipeline,
    risk_label,
):
    strengths = []
    risk_factors = []
    recommendations = []
    simulations = []

    projects = int(placement_profile.projects_count if placement_profile else 0)
    certs = int(placement_profile.workshops_certifications_count if placement_profile else 0)
    aptitude = float(
        placement_profile.aptitude_test_score
        if placement_profile and placement_profile.aptitude_test_score is not None
        else 60.0
    )
    training = _yes_no_title(placement_profile.placement_training if placement_profile else "No", "No")
    extracurricular_cnt = int(placement_profile.extracurricular_count if placement_profile else 0)
    study_hrs = float(student.self_study_hours_weekly or 6.0)
    commute_mins = int(student.commute_time_mins or 30)
    ssc = float(student.ssc_marks or 65.0)
    hsc = float(student.hsc_marks or 65.0)
    cgpa = marks_stats["cgpa10"]

    # --- Strengths & Risk Factors ---
    if cgpa >= 7.5:
        strengths.append(f"Strong academic standing ({marks_stats['percentage']:.1f}% / {cgpa:.2f} CGPA)")
    elif marks_stats["subjectsCount"] > 0 and cgpa < 6.0:
        risk_factors.append(f"Low cumulative marks ({marks_stats['percentage']:.1f}%) limits placement shortlisting")

    if marks_stats["failedSubjects"] > 0:
        risk_factors.append(f"{marks_stats['failedSubjects']} backlog/failed subject(s) recorded")

    if internships >= 1:
        strengths.append(f"Completed {internships} internship(s)")
    else:
        risk_factors.append("No internship experience logged yet")

    if projects >= 2:
        strengths.append(f"{projects} hands-on project(s) built")
    elif projects == 0:
        risk_factors.append("Zero projects recorded in placement profile")

    if aptitude >= 75:
        strengths.append(f"High aptitude score ({aptitude:.0f}/100)")
    elif aptitude < 60:
        risk_factors.append(f"Aptitude test score ({aptitude:.0f}/100) is below recruiter cutoff")

    if training == "Yes":
        strengths.append("Enrolled in college placement training")
    else:
        risk_factors.append("Not yet enrolled in placement training")

    if att_stats["total"] > 0:
        if att_stats["percentage"] >= 80:
            strengths.append(f"Consistent class attendance ({att_stats['percentage']:.1f}%)")
        elif att_stats["percentage"] < 75:
            risk_factors.append(f"Recorded attendance ({att_stats['percentage']:.1f}%) is below 75% threshold")

    if commute_mins >= 60 and not student.hostel_resident:
        risk_factors.append(f"Long daily commute ({commute_mins} mins) increases absence risk")

    if study_hrs >= 12:
        strengths.append(f"Dedicated self-study routine ({study_hrs:.1f} hrs/week)")
    elif study_hrs < 5:
        risk_factors.append(f"Low weekly self-study ({study_hrs:.1f} hrs/week)")

    if not placement_profile:
        risk_factors.append("Placement profile not filled yet (using baseline defaults for projects/aptitude)")

    # --- Model-Driven What-If Simulations ---
    # 1. Placement simulations
    if internships < 2:
        sim_feat = dict(placement_features, Internships=internships + 1)
        new_prob = _predict_placement_prob(placement_pipeline, sim_feat)
        delta = round(new_prob - placement_prob, 2)
        if delta > 0.2:
            simulations.append({
                "area": "Placement",
                "action": f"Complete {internships + 1} internship{'s' if internships + 1 > 1 else ''}",
                "impact": f"+{delta:.1f}% placement probability (to {new_prob:.1f}%)",
                "delta": delta,
            })

    if projects < 3:
        target_proj = max(2, projects + 1)
        sim_feat = dict(placement_features, Projects=target_proj)
        new_prob = _predict_placement_prob(placement_pipeline, sim_feat)
        delta = round(new_prob - placement_prob, 2)
        if delta > 0.2:
            simulations.append({
                "area": "Placement",
                "action": f"Build {target_proj} portfolio projects",
                "impact": f"+{delta:.1f}% placement probability (to {new_prob:.1f}%)",
                "delta": delta,
            })

    if training == "No":
        sim_feat = dict(placement_features, PlacementTraining="Yes")
        new_prob = _predict_placement_prob(placement_pipeline, sim_feat)
        delta = round(new_prob - placement_prob, 2)
        if delta > 0.2:
            simulations.append({
                "area": "Placement",
                "action": "Complete Placement Training program",
                "impact": f"+{delta:.1f}% placement probability (to {new_prob:.1f}%)",
                "delta": delta,
            })

    if aptitude < 80:
        sim_feat = dict(placement_features, AptitudeTestScore=82.0)
        new_prob = _predict_placement_prob(placement_pipeline, sim_feat)
        delta = round(new_prob - placement_prob, 2)
        if delta > 0.2:
            simulations.append({
                "area": "Placement",
                "action": "Raise Aptitude Test score to 82+",
                "impact": f"+{delta:.1f}% placement probability (to {new_prob:.1f}%)",
                "delta": delta,
            })

    if certs < 2:
        sim_feat = dict(placement_features, **{"Workshops/Certifications": certs + 2})
        new_prob = _predict_placement_prob(placement_pipeline, sim_feat)
        delta = round(new_prob - placement_prob, 2)
        if delta > 0.2:
            simulations.append({
                "area": "Placement",
                "action": f"Earn {certs + 2} industry certifications",
                "impact": f"+{delta:.1f}% placement probability (to {new_prob:.1f}%)",
                "delta": delta,
            })

    # 2. GPA simulations
    if study_hrs < 15:
        target_study = round(min(20.0, study_hrs + 5.0), 1)
        sim_acad = dict(academic_features, StudyTimeWeekly=target_study)
        new_gpa = float(gpa_pipeline.predict(pd.DataFrame([sim_acad]))[0])
        gpa_delta = round(new_gpa - predicted_gpa, 2)
        if gpa_delta > 0.03:
            simulations.append({
                "area": "Academics",
                "action": f"Increase weekly self-study to {target_study} hrs/week",
                "impact": f"+{gpa_delta:.2f} predicted GPA (to {new_gpa:.2f} / 4.0)",
                "delta": round(gpa_delta * 10, 2),
            })

    if att_stats["absent"] > 2:
        reduced_absences = max(0, att_stats["absent"] - 4)
        sim_acad = dict(academic_features, Absences=reduced_absences)
        new_gpa = float(gpa_pipeline.predict(pd.DataFrame([sim_acad]))[0])
        gpa_delta = round(new_gpa - predicted_gpa, 2)
        if gpa_delta > 0.03:
            simulations.append({
                "area": "Attendance",
                "action": "Cut class absences by 4 sessions",
                "impact": f"+{gpa_delta:.2f} predicted GPA (to {new_gpa:.2f} / 4.0)",
                "delta": round(gpa_delta * 10, 2),
            })

    simulations.sort(key=lambda item: item["delta"], reverse=True)

    # --- Actionable Recommendations ---
    for sim in simulations[:3]:
        recommendations.append(f"{sim['action']} → {sim['impact']}")

    if att_stats["total"] > 0 and att_stats["percentage"] < 75:
        needed = max(1, int(np.ceil((0.75 * att_stats["total"] - att_stats["present"]) / 0.25)))
        recommendations.append(
            f"Attend the next {needed} consecutive lectures without absence to cross the 75% minimum attendance requirement."
        )

    if not recommendations:
        recommendations.append(
            "Maintain current study hours, attendance consistency, and project portfolio to stay in the top readiness tier."
        )

    return {
        "placementTier": _placement_tier(placement_prob),
        "strengths": strengths[:4],
        "riskFactors": risk_factors[:4],
        "simulations": simulations[:4],
        "recommendations": recommendations[:4],
        "profileSnapshot": {
            "cgpa": cgpa,
            "internships": internships,
            "projects": projects,
            "certifications": certs,
            "aptitudeScore": aptitude,
            "placementTraining": training,
            "extracurricularCount": extracurricular_cnt,
            "studyHoursWeekly": study_hrs,
            "commuteMins": commute_mins,
            "sscMarks": ssc,
            "hscMarks": hsc,
            "hasPlacementProfile": placement_profile is not None,
        },
    }


def _student_prediction(student):
    marks = _marks_stats(student)
    att = _attendance_stats(student)
    placement_profile = StudentPlacementProfile.objects.filter(student=student).first()
    internships = StudentInternship.objects.filter(student=student).count()

    # 1. Placement Prediction (9 real DB-backed features)
    placement_features = {
        "CGPA": marks["cgpa10"] if marks["subjectsCount"] > 0 else round(((float(student.ssc_marks or 65) + float(student.hsc_marks or 65)) / 20.0), 2),
        "Internships": internships,
        "Projects": int(placement_profile.projects_count if placement_profile else 0),
        "Workshops/Certifications": int(placement_profile.workshops_certifications_count if placement_profile else 0),
        "AptitudeTestScore": float(
            placement_profile.aptitude_test_score
            if placement_profile and placement_profile.aptitude_test_score is not None
            else 60.0
        ),
        "ExtracurricularActivities": (
            "Yes" if (placement_profile and placement_profile.extracurricular_count > 0) else "No"
        ),
        "PlacementTraining": _yes_no_title(
            placement_profile.placement_training if placement_profile else "No", "No"
        ),
        "SSC_Marks": float(student.ssc_marks or 65.0),
        "HSC_Marks": float(student.hsc_marks or 65.0),
    }
    placement_pipeline = get_model("placement_model.pkl")
    placement_prob = _predict_placement_prob(placement_pipeline, placement_features)

    # 2. Attendance Behavior Prediction (7 real DB-backed features)
    study_weekly = float(student.self_study_hours_weekly or 6.0)
    attendance_features = {
        "age": _age(student),
        "gender": _normalize_gender_attendance(student.gender),
        "parent_education": _normalize_parent_edu_text(student.parent_education),
        "internet_access": _yes_no_lower(student.internet_access, "yes"),
        "hostel_resident": "yes" if student.hostel_resident == 1 else "no",
        "study_hours": round(study_weekly / 7.0, 2),
        "travel_time_minutes": int(student.commute_time_mins or 30),
    }
    attendance_pipeline = get_model("attendance_model.pkl")
    attendance_propensity = _predict_attendance_prob(attendance_pipeline, attendance_features)

    # Blend recorded attendance with ML behavioral propensity for end-of-semester forecast
    if att["total"] > 0:
        projected_attendance = round(0.75 * att["percentage"] + 0.25 * attendance_propensity, 2)
    else:
        projected_attendance = attendance_propensity

    # 3. GPA & Academic Risk Prediction (8 real DB-backed features)
    academic_features = {
        "Age": _age(student),
        "Gender": _normalize_gender_academic(student.gender),
        "ParentalEducation": _normalize_parent_edu_code(student.parent_education),
        "StudyTimeWeekly": study_weekly,
        "Absences": att["absent"],
        "Tutoring": _yes_no_int(student.tutoring, 0),
        "Extracurricular": 1 if (placement_profile and placement_profile.extracurricular_count > 0) else 0,
        "Sports": _yes_no_int(student.sports, 0),
    }
    gpa_pipeline = get_model("gpa_model.pkl")
    risk_pipeline = get_model("risk_model.pkl")

    academic_df = pd.DataFrame([academic_features])
    gpa_prediction = round(float(gpa_pipeline.predict(academic_df)[0]), 2)
    projected_percentage = round(min(100.0, max(0.0, (gpa_prediction / 4.0) * 100.0)), 2)

    risk_class = int(float(risk_pipeline.predict(academic_df)[0]))
    risk_map = {
        0: "Safe",
        1: "Low Risk",
        2: "Moderate Risk",
        3: "High Risk",
        4: "Critical Risk",
    }
    risk_label = risk_map.get(risk_class, "Moderate Risk")

    # Escalate risk if recorded attendance < 65% or student has active failed subjects
    if (att["total"] > 0 and att["percentage"] < 65.0) or marks["failedSubjects"] >= 2:
        if risk_label in ("Safe", "Low Risk"):
            risk_label = "Moderate Risk"

    insights = _build_insights_and_simulations(
        student=student,
        att_stats=att,
        marks_stats=marks,
        internships=internships,
        placement_profile=placement_profile,
        placement_features=placement_features,
        placement_prob=placement_prob,
        placement_pipeline=placement_pipeline,
        attendance_propensity=attendance_propensity,
        academic_features=academic_features,
        predicted_gpa=gpa_prediction,
        gpa_pipeline=gpa_pipeline,
        risk_label=risk_label,
    )

    missing_notes = []
    if marks["subjectsCount"] == 0:
        missing_notes.append("no semester marks recorded yet (estimated baseline CGPA from SSC/HSC marks)")
    if att["total"] == 0:
        missing_notes.append("no lecture attendance sessions logged yet")
    if placement_profile is None:
        missing_notes.append("no placement profile entry yet")

    feature_notes = (
        f"Note: Student currently has {', '.join(missing_notes)}."
        if missing_notes
        else ""
    )

    return {
        "studentId": student.student_id,
        "name": student.student_name,
        "department": student.department or "General",
        "semester": student.semester or "1st",
        "attendancePercentage": att["percentage"],
        "attendancePropensity": attendance_propensity,
        "projectedAttendance": projected_attendance,
        "attendanceTotalClasses": att["total"],
        "attendancePresentClasses": att["present"],
        "attendanceAbsentClasses": att["absent"],
        "currentPercentage": marks["percentage"],
        "projectedPercentage": projected_percentage,
        "placementProbability": placement_prob,
        "placementPredictedClass": "Placed" if placement_prob >= 50.0 else "NotPlaced",
        "placementTier": insights["placementTier"],
        "predictedGPA": gpa_prediction,
        "predictedGradeClass": risk_class,
        "academicRisk": risk_label,
        "internships": internships,
        "strengths": insights["strengths"],
        "riskFactors": insights["riskFactors"],
        "simulations": insights["simulations"],
        "recommendations": insights["recommendations"],
        "profileSnapshot": insights["profileSnapshot"],
        "featureNotes": feature_notes,
    }


def _actor(request):
    return (
        request.headers.get("X-Actor-Role", "").strip().lower(),
        request.headers.get("X-Actor-Id", "").strip(),
    )


@api_view(["GET"])
def ai_student(request, student_id=None):
    role, actor_id = _actor(request)
    requested = student_id or actor_id

    if role == "student" and requested.lower() != actor_id.lower():
        return Response(
            {"detail": "Students can only access their own analytics."},
            status=403,
        )
    if role not in ("faculty", "student"):
        return Response({"detail": "Role header required."}, status=403)

    student = Student.objects.filter(student_id__iexact=requested).first()
    if not student:
        return Response({"detail": "Student not found."}, status=404)

    if role == "faculty" and actor_id:
        faculty = Faculty.objects.filter(faculty_id__iexact=actor_id).first()
        if not faculty or (faculty.department or "").lower() != (student.department or "").lower():
            return Response(
                {"detail": "Faculty may only view students in their department."},
                status=403,
            )

    try:
        return Response(_student_prediction(student))
    except Exception as exc:
        return Response({"detail": str(exc)}, status=500)




@api_view(["GET"])
def ai_college_summary(request):
    role, actor_id = _actor(request)
    if role not in ("faculty"):
        return Response({"detail": "Faculty role required."}, status=403)

    students = Student.objects.all()
    if role == "faculty":
        faculty = Faculty.objects.filter(faculty_id__iexact=actor_id).first()
        if not faculty:
            return Response({"detail": "Faculty not found."}, status=403)
        students = students.filter(department__iexact=faculty.department)

    results = []
    for student in students:
        try:
            results.append(_student_prediction(student))
        except Exception:
            continue

    if not results:
        return Response({
            "totalStudents": 0,
            "avgPlacementProbability": 0,
            "avgAttendance": 0,
            "avgProjectedAttendance": 0,
            "avgPredictedGPA": 0,
            "riskCount": 0,
            "readyForPlacementCount": 0,
            "departmentForecasts": [],
            "predictions": [],
        })

    by_dept = {}
    for item in results:
        dept = item.get("department") or "Unassigned"
        by_dept.setdefault(dept, []).append(item)

    departments = []
    for dept, items in sorted(by_dept.items()):
        departments.append({
            "department": dept,
            "students": len(items),
            "avgPlacementProbability": round(
                sum(i["placementProbability"] for i in items) / len(items), 2
            ),
            "avgAttendance": round(
                sum(i["attendancePercentage"] for i in items) / len(items), 2
            ),
            "avgProjectedAttendance": round(
                sum(i["projectedAttendance"] for i in items) / len(items), 2
            ),
            "avgPredictedGPA": round(
                sum(i["predictedGPA"] for i in items) / len(items), 2
            ),
            "riskCount": sum(
                i["academicRisk"] in ("High Risk", "Critical Risk") for i in items
            ),
        })

    return Response({
        "totalStudents": len(results),
        "avgPlacementProbability": round(
            sum(i["placementProbability"] for i in results) / len(results), 2
        ),
        "avgAttendance": round(
            sum(i["attendancePercentage"] for i in results) / len(results), 2
        ),
        "avgProjectedAttendance": round(
            sum(i["projectedAttendance"] for i in results) / len(results), 2
        ),
        "avgPredictedGPA": round(
            sum(i["predictedGPA"] for i in results) / len(results), 2
        ),
        "riskCount": sum(
            i["academicRisk"] in ("High Risk", "Critical Risk") for i in results
        ),
        "readyForPlacementCount": sum(
            i["placementProbability"] >= 70 for i in results
        ),
        "departmentForecasts": departments,
        "predictions": results,
    })