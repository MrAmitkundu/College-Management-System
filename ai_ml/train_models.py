
"""
College Management System - AI Model Training
============================================

Trains four machine-learning models:
1. Attendance Prediction (Classification)
2. Placement Prediction (Classification)
3. GPA Prediction (Regression)
4. Academic Risk / GradeClass Prediction (Classification)

Dataset location:
    ai_ml/dataset/

Model output location:
    ai_ml/trained/

Run:
    python ai_ml/train_models.py
"""

from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer, make_column_selector
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer

from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor

from sklearn.model_selection import train_test_split

from sklearn.metrics import (
    classification_report,
    accuracy_score,
    mean_absolute_error,
    r2_score
)

warnings.filterwarnings("ignore")


# ============================================================
# PATH CONFIGURATION
# ============================================================

ROOT = Path(__file__).resolve().parent

DATA = ROOT / "dataset"
OUT = ROOT / "trained"

OUT.mkdir(parents=True, exist_ok=True)

ATTENDANCE_FILE = DATA / "Attendance_Prediction.csv"
PLACEMENT_FILE = DATA / "placementdata.csv"
ACADEMIC_FILE = DATA / "Student_performance_data _.csv"


# ============================================================
# PREPROCESSING PIPELINE
# ============================================================

def create_pipeline(model):
    """
    Automatically handles numeric and categorical columns.

    Numeric columns:
        Median imputation

    Categorical columns:
        Most frequent imputation
        One-hot encoding

    Prevents text values such as 'No' and 'Yes'
    from being sent to the numeric median imputer.
    """

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    numeric_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median"))
    ])

    preprocessing = ColumnTransformer(
        transformers=[
            (
                "categorical",
                categorical_pipeline,
                make_column_selector(
                    dtype_include=["object", "category", "bool"]
                )
            ),
            (
                "numeric",
                numeric_pipeline,
                make_column_selector(dtype_include=np.number)
            )
        ],
        remainder="drop"
    )

    pipeline = Pipeline([
        ("preprocessing", preprocessing),
        ("model", model)
    ])

    return pipeline


# ============================================================
# UTILITY
# ============================================================

def check_dataset(path):
    """Verify that the dataset exists."""

    if not path.exists():
        raise FileNotFoundError(
            f"\nDataset not found: {path}\n"
            f"Place the required CSV file inside: {DATA}"
        )


def clean_dataframe(df):
    """Basic dataframe cleanup."""

    df = df.copy()

    # Remove leading/trailing spaces from column names
    df.columns = df.columns.astype(str).str.strip()

    # Remove duplicate rows
    df = df.drop_duplicates()

    # Normalize textual values
    for col in df.select_dtypes(include=["object"]).columns:
        df[col] = df[col].apply(
            lambda x: x.strip() if isinstance(x, str) else x
        )

        df[col] = df[col].replace("", np.nan)

    return df


def train_classifier(
    X,
    y,
    model,
    model_name,
    output_filename
):
    """Train and save a classification model."""

    print("\n" + "=" * 60)
    print(f"TRAINING: {model_name}")
    print("=" * 60)

    # Remove rows with missing target values
    valid = y.notna()

    X = X.loc[valid].copy()
    y = y.loc[valid].copy()

    if len(X) < 10:
        raise ValueError(
            f"Not enough records to train {model_name}."
        )

    # Use stratification only if every class has enough samples
    class_counts = y.value_counts()

    stratify_target = (
        y if class_counts.min() >= 2 else None
    )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=stratify_target
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print("\nClassification Report:")
    print(
        classification_report(
            y_test,
            predictions,
            zero_division=0
        )
    )

    print(
        "Accuracy:",
        round(accuracy_score(y_test, predictions), 4)
    )

    output_path = OUT / output_filename

    joblib.dump(model, output_path)

    print(f"\nModel saved: {output_path}")

    return model


def train_regressor(
    X,
    y,
    model,
    model_name,
    output_filename
):
    """Train and save a regression model."""

    print("\n" + "=" * 60)
    print(f"TRAINING: {model_name}")
    print("=" * 60)

    # Remove rows with missing target values
    valid = y.notna()

    X = X.loc[valid].copy()
    y = y.loc[valid].copy()

    if len(X) < 10:
        raise ValueError(
            f"Not enough records to train {model_name}."
        )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print("\nRegression Evaluation:")

    print(
        "Mean Absolute Error:",
        round(mean_absolute_error(y_test, predictions), 4)
    )

    print(
        "R2 Score:",
        round(r2_score(y_test, predictions), 4)
    )

    output_path = OUT / output_filename

    joblib.dump(model, output_path)

    print(f"\nModel saved: {output_path}")

    return model


# ============================================================
# 1. ATTENDANCE PREDICTION
# ============================================================

def train_attendance():

    check_dataset(ATTENDANCE_FILE)

    df = pd.read_csv(ATTENDANCE_FILE)
    df = clean_dataframe(df)

    print("\nAttendance dataset shape:", df.shape)

    target = "attendance"

    if target not in df.columns:
        raise ValueError(
            "attendance column not found in Attendance_Prediction.csv"
        )

    # Avoid ID and post-outcome information as predictors.
    # absence_reason may only be known after an absence occurs.
    drop_columns = [
        col for col in [
            "student_id",
            "attendance",
            "absence_reason"
        ]
        if col in df.columns
    ]

    X = df.drop(columns=drop_columns)
    y = df[target]

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=300,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1
        )
    )

    train_classifier(
        X,
        y,
        model,
        "Attendance Prediction",
        "attendance_model.pkl"
    )


# ============================================================
# 2. PLACEMENT PREDICTION
# ============================================================

def train_placement():

    check_dataset(PLACEMENT_FILE)

    df = pd.read_csv(PLACEMENT_FILE)
    df = clean_dataframe(df)

    print("\nPlacement dataset shape:", df.shape)

    target = "PlacementStatus"

    if target not in df.columns:
        raise ValueError(
            "PlacementStatus column not found in placementdata.csv"
        )

    # StudentID is an identifier, not a predictive feature.
    drop_columns = [
        col for col in [
            "StudentID",
            "PlacementStatus"
        ]
        if col in df.columns
    ]

    X = df.drop(columns=drop_columns)
    y = df[target]

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=350,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1
        )
    )

    train_classifier(
        X,
        y,
        model,
        "Placement Prediction",
        "placement_model.pkl"
    )


# ============================================================
# 3. GPA / SEMESTER PERFORMANCE PREDICTION
# ============================================================

def train_gpa():

    check_dataset(ACADEMIC_FILE)

    df = pd.read_csv(ACADEMIC_FILE)
    df = clean_dataframe(df)

    print("\nAcademic dataset shape:", df.shape)

    target = "GPA"

    if target not in df.columns:
        raise ValueError(
            "GPA column not found in Student_performance_data _.csv"
        )

    # GradeClass is excluded to avoid target-derived leakage.
    # StudentID is excluded because it is an identifier.
    drop_columns = [
        col for col in [
            "StudentID",
            "GPA",
            "GradeClass"
        ]
        if col in df.columns
    ]

    X = df.drop(columns=drop_columns)
    y = pd.to_numeric(df[target], errors="coerce")

    model = create_pipeline(
        RandomForestRegressor(
            n_estimators=350,
            random_state=42,
            n_jobs=-1
        )
    )

    train_regressor(
        X,
        y,
        model,
        "GPA Prediction",
        "gpa_model.pkl"
    )


# ============================================================
# 4. ACADEMIC RISK / GRADE CLASS PREDICTION
# ============================================================

def train_risk():

    check_dataset(ACADEMIC_FILE)

    df = pd.read_csv(ACADEMIC_FILE)
    df = clean_dataframe(df)

    print("\nAcademic risk dataset shape:", df.shape)

    target = "GradeClass"

    if target not in df.columns:
        raise ValueError(
            "GradeClass column not found in "
            "Student_performance_data _.csv"
        )

    # Exclude GPA because GradeClass may be derived from GPA.
    # StudentID is an identifier.
    drop_columns = [
        col for col in [
            "StudentID",
            "GPA",
            "GradeClass"
        ]
        if col in df.columns
    ]

    X = df.drop(columns=drop_columns)
    y = df[target]

    model = create_pipeline(
        RandomForestClassifier(
            n_estimators=350,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1
        )
    )

    train_classifier(
        X,
        y,
        model,
        "Academic Risk / GradeClass Prediction",
        "risk_model.pkl"
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 60)
    print("COLLEGE MANAGEMENT SYSTEM - AI MODEL TRAINING")
    print("=" * 60)

    print("\nDataset folder:", DATA)
    print("Model output folder:", OUT)

    # Train all four models
    train_attendance()
    train_placement()
    train_gpa()
    train_risk()

    print("\n" + "=" * 60)
    print("ALL FOUR MODELS TRAINED SUCCESSFULLY!")
    print("=" * 60)

    print("\nGenerated files:")

    for file in OUT.glob("*.pkl"):
        print(" -", file.name)


if __name__ == "__main__":
    main()
