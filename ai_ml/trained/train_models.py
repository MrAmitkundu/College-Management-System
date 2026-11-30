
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
