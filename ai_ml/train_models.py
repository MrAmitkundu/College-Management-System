<<<<<<< HEAD

import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import (
    RandomForestClassifier,
    RandomForestRegressor
)
from sklearn.linear_model import LinearRegression
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    mean_absolute_error,
    r2_score
)

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "datasets")
OUTPUT = os.path.join(BASE, "trained")

os.makedirs(OUTPUT, exist_ok=True)


# --------------------------------
# 1. ATTENDANCE PREDICTION
# --------------------------------

df = pd.read_csv(
    os.path.join(DATA, "Attendance_Prediction.csv")
)

features = [
    "course",
    "year",
    "internet_access",
    "hostel_resident",
    "class_type",
    "weather",
    "study_hours",
    "sleep_hours",
    "travel_time_minutes"
]

X = df[features]
y = df["attendance"]

categorical = [
    "course", "year", "internet_access",
    "hostel_resident", "class_type", "weather"
]

numerical = [
    "study_hours", "sleep_hours",
    "travel_time_minutes"
]

preprocessor = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"),
     categorical),
    ("num", "passthrough", numerical)
])

attendance_model = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestClassifier(
        n_estimators=150,
        random_state=42,
        class_weight="balanced"
    ))
])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2,
    random_state=42, stratify=y
)

attendance_model.fit(X_train, y_train)

pred = attendance_model.predict(X_test)

print("\nATTENDANCE REPORT")
print(classification_report(y_test, pred))
print(confusion_matrix(y_test, pred))

joblib.dump(
    attendance_model,
    os.path.join(OUTPUT, "attendance_model.pkl")
)


# --------------------------------
# 2. PLACEMENT PREDICTION
# --------------------------------

df = pd.read_csv(
    os.path.join(DATA, "college_student_placement_dataset.csv")
)

features = [
    "IQ",
    "Prev_Sem_Result",
    "CGPA",
    "Academic_Performance",
    "Internship_Experience",
    "Extra_Curricular_Score",
    "Communication_Skills",
    "Projects_Completed"
]

X = df[features]
y = df["Placement"]

categorical = ["Internship_Experience"]

numerical = [
    "IQ", "Prev_Sem_Result", "CGPA",
    "Academic_Performance",
    "Extra_Curricular_Score",
    "Communication_Skills",
    "Projects_Completed"
]

preprocessor = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"),
     categorical),
    ("num", "passthrough", numerical)
])

placement_model = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestClassifier(
        n_estimators=150,
        random_state=42,
        class_weight="balanced"
    ))
])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2,
    random_state=42, stratify=y
)

placement_model.fit(X_train, y_train)

pred = placement_model.predict(X_test)

print("\nPLACEMENT REPORT")
print(classification_report(y_test, pred))
print(confusion_matrix(y_test, pred))

joblib.dump(
    placement_model,
    os.path.join(OUTPUT, "placement_model.pkl")
)


# --------------------------------
# 3. STUDENT MARKS PREDICTION
# --------------------------------

df = pd.read_csv(
    os.path.join(DATA, "Student_Marks.csv")
)

X = df[["number_courses", "time_study"]]
y = df["Marks"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

marks_model = Pipeline([
    ("model", LinearRegression())
])

marks_model.fit(X_train, y_train)

pred = marks_model.predict(X_test)

print("\nMARKS REPORT")
print("MAE:", mean_absolute_error(y_test, pred))
print("R2:", r2_score(y_test, pred))

joblib.dump(
    marks_model,
    os.path.join(OUTPUT, "marks_model.pkl")
)

print("\nAll three models trained and saved!")
=======
"""
College Management System - AI Model Training
=============================================

Trains four machine-learning models strictly using features stored in the
B.B. College MySQL database (no synthetic or uncollected placeholder inputs):

1. Attendance Prediction (Classification -> attendance_model.pkl)
2. Placement Prediction (Classification -> placement_model.pkl)
3. Next-Semester GPA Prediction (Regression -> gpa_model.pkl)
4. Academic Risk / GradeClass Prediction (Classification -> risk_model.pkl)

Run:
    python ai_ml/train_models.py
"""

from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer, make_column_selector
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    mean_absolute_error,
    r2_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "dataset"
OUT = ROOT / "trained"
OUT.mkdir(parents=True, exist_ok=True)

ATTENDANCE_FILE = DATA / "Attendance_Prediction.csv"
PLACEMENT_FILE = DATA / "placementdata.csv"
ACADEMIC_FILE = DATA / "Student_performance_data _.csv"

# Exact feature subsets aligned with MySQL tables (student, student_marks,
# attendance_record, student_internship, student_placement_profile)
ATTENDANCE_FEATURES = [
    "age",
    "gender",
    "parent_education",
    "internet_access",
    "hostel_resident",
    "study_hours",
    "travel_time_minutes",
]

PLACEMENT_FEATURES = [
    "CGPA",
    "Internships",
    "Projects",
    "Workshops/Certifications",
    "AptitudeTestScore",
    "ExtracurricularActivities",
    "PlacementTraining",
    "SSC_Marks",
    "HSC_Marks",
]

ACADEMIC_FEATURES = [
    "Age",
    "Gender",
    "ParentalEducation",
    "StudyTimeWeekly",
    "Absences",
    "Tutoring",
    "Extracurricular",
    "Sports",
]


def create_pipeline(model):
    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])

    numeric_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
    ])

    preprocessing = ColumnTransformer(
        transformers=[
            (
                "categorical",
                categorical_pipeline,
                make_column_selector(dtype_include=["object", "category", "bool"]),
            ),
            (
                "numeric",
                numeric_pipeline,
                make_column_selector(dtype_include=np.number),
            ),
        ],
        remainder="drop",
    )

    return Pipeline([
        ("preprocessing", preprocessing),
        ("model", model),
    ])


def check_dataset(path):
    if not path.exists():
        raise FileNotFoundError(
            f"\nDataset not found: {path}\n"
            f"Place the required CSV file inside: {DATA}"
        )


def clean_dataframe(df):
    df = df.copy()
    df.columns = df.columns.astype(str).str.strip()
    df = df.drop_duplicates()

    for col in df.select_dtypes(include=["object"]).columns:
        df[col] = df[col].apply(lambda x: x.strip() if isinstance(x, str) else x)
        df[col] = df[col].replace("", np.nan)

    return df


def _normalize_parent_edu_text(value):
    if pd.isna(value):
        return np.nan
    s = str(value).strip().lower()
    if "no" in s or "none" in s:
        return "no formal"
    if "high" in s:
        return "high school"
    if "post" in s or "master" in s:
        return "post graduate"
    if "phd" in s or "doctor" in s:
        return "phd"
    if "grad" in s or "bachelor" in s or "some college" in s:
        return "graduate"
    return s


def train_classifier(X, y, model, model_name, output_filename):
    print("\n" + "=" * 60)
    print(f"TRAINING: {model_name}")
    print(f"Features ({len(X.columns)}): {list(X.columns)}")
    print("=" * 60)

    valid = y.notna()
    X = X.loc[valid].copy()
    y = y.loc[valid].copy()

    if len(X) < 10:
        raise ValueError(f"Not enough records to train {model_name}.")

    class_counts = y.value_counts()
    stratify_target = y if class_counts.min() >= 2 else None

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=stratify_target
    )

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    print("\nClassification Report:")
    print(classification_report(y_test, predictions, zero_division=0))
    print("Accuracy:", round(accuracy_score(y_test, predictions), 4))

    output_path = OUT / output_filename
    joblib.dump(model, output_path)
    print(f"\nModel saved: {output_path}")
    return model


def train_regressor(X, y, model, model_name, output_filename):
    print("\n" + "=" * 60)
    print(f"TRAINING: {model_name}")
    print(f"Features ({len(X.columns)}): {list(X.columns)}")
    print("=" * 60)

    valid = y.notna()
    X = X.loc[valid].copy()
    y = y.loc[valid].copy()

    if len(X) < 10:
        raise ValueError(f"Not enough records to train {model_name}.")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42
    )

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    print("\nRegression Evaluation:")
    print("Mean Absolute Error:", round(mean_absolute_error(y_test, predictions), 4))
    print("R2 Score:", round(r2_score(y_test, predictions), 4))

    output_path = OUT / output_filename
    joblib.dump(model, output_path)
    print(f"\nModel saved: {output_path}")
    return model


def train_attendance():
    check_dataset(ATTENDANCE_FILE)
    df = clean_dataframe(pd.read_csv(ATTENDANCE_FILE))

    if "attendance" not in df.columns:
        raise ValueError("attendance column not found in Attendance_Prediction.csv")

    for col in ("gender", "internet_access", "hostel_resident"):
        if col in df.columns:
            df[col] = df[col].astype(str).str.strip().str.lower()

    if "parent_education" in df.columns:
        df["parent_education"] = df["parent_education"].apply(_normalize_parent_edu_text)

    available = [c for c in ATTENDANCE_FEATURES if c in df.columns]
    X = df[available].copy()
    y = pd.to_numeric(df["attendance"], errors="coerce")

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=250,
            max_depth=12,
            min_samples_leaf=5,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1,
        )
    )

    train_classifier(X, y, model, "Attendance Behavior Prediction", "attendance_model.pkl")


def train_placement():
    check_dataset(PLACEMENT_FILE)
    df = clean_dataframe(pd.read_csv(PLACEMENT_FILE))

    if "PlacementStatus" not in df.columns:
        raise ValueError("PlacementStatus column not found in placementdata.csv")

    for col in ("ExtracurricularActivities", "PlacementTraining"):
        if col in df.columns:
            df[col] = df[col].astype(str).str.strip().str.title()

    available = [c for c in PLACEMENT_FEATURES if c in df.columns]
    X = df[available].copy()
    y = df["PlacementStatus"].astype(str).str.strip()

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=300,
            max_depth=12,
            min_samples_leaf=4,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1,
        )
    )

    train_classifier(X, y, model, "Placement Readiness Prediction", "placement_model.pkl")


def train_gpa():
    check_dataset(ACADEMIC_FILE)
    df = clean_dataframe(pd.read_csv(ACADEMIC_FILE))

    if "GPA" not in df.columns:
        raise ValueError("GPA column not found in Student_performance_data _.csv")

    available = [c for c in ACADEMIC_FEATURES if c in df.columns]
    X = df[available].copy()
    y = pd.to_numeric(df["GPA"], errors="coerce")

    model = create_pipeline(
        RandomForestRegressor(
            n_estimators=300,
            max_depth=12,
            min_samples_leaf=4,
            random_state=42,
            n_jobs=-1,
        )
    )

    train_regressor(X, y, model, "GPA Prediction", "gpa_model.pkl")


def train_risk():
    check_dataset(ACADEMIC_FILE)
    df = clean_dataframe(pd.read_csv(ACADEMIC_FILE))

    if "GradeClass" not in df.columns:
        raise ValueError("GradeClass column not found in Student_performance_data _.csv")

    available = [c for c in ACADEMIC_FEATURES if c in df.columns]
    X = df[available].copy()
    y = pd.to_numeric(df["GradeClass"], errors="coerce")

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=300,
            max_depth=12,
            min_samples_leaf=4,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1,
        )
    )

    train_classifier(X, y, model, "Academic Risk / GradeClass Prediction", "risk_model.pkl")


def main():
    print("=" * 60)
    print("COLLEGE MANAGEMENT SYSTEM - AI MODEL TRAINING")
    print("=" * 60)
    print("\nDataset folder:", DATA)
    print("Model output folder:", OUT)

    train_attendance()
    train_placement()
    train_gpa()
    train_risk()

    print("\n" + "=" * 60)
    print("ALL FOUR MODELS TRAINED SUCCESSFULLY!")
    print("=" * 60)
    for file in sorted(OUT.glob("*.pkl")):
        print(" -", file.name)


if __name__ == "__main__":
    main()
>>>>>>> origin/amit
