
from pathlib import Path

import joblib
import pandas as pd

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "Student_Marks.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "marks_model.joblib"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


# Load dataset
df = pd.read_csv(DATA_PATH)

FEATURES = ["number_courses", "time_study"]
TARGET = "Marks"

X = df[FEATURES]
y = df[TARGET]


# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)


# Build regression pipeline
model = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
    ("regressor", LinearRegression())
])


# Cross-validation on training data
cv_scores = cross_val_score(
    model,
    X_train,
    y_train,
    cv=5,
    scoring="r2"
)


# Train model
model.fit(X_train, y_train)


# Test predictions
predictions = model.predict(X_test)

mae = mean_absolute_error(y_test, predictions)
mse = mean_squared_error(y_test, predictions)
rmse = mse ** 0.5
r2 = r2_score(y_test, predictions)


# Save model
joblib.dump({
    "model": model,
    "features": FEATURES,
    "target": TARGET,
    "model_type": "LinearRegression"
}, MODEL_PATH)


# Display results
print("\n========== MARKS MODEL RESULTS ==========")
print(f"Dataset rows       : {len(df)}")
print(f"Training rows      : {len(X_train)}")
print(f"Testing rows       : {len(X_test)}")

print(f"\nCV R2 scores       : {cv_scores}")
print(f"Mean CV R2         : {cv_scores.mean():.4f}")

print(f"\nMAE                : {mae:.4f}")
print(f"RMSE               : {rmse:.4f}")
print(f"Test R2 Score      : {r2:.4f}")

print(f"\nModel saved at     : {MODEL_PATH}")
print("========================================")
