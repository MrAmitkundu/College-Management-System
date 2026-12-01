
from pathlib import Path

import joblib
import pandas as pd

from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold,
    cross_validate,
)
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
)

BASE_DIR = Path(__file__).parent
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

DATA_PATH = BASE_DIR / "college_student_placement_dataset.csv"
MODEL_PATH = MODEL_DIR / "placement_tree_model.joblib"

# Load dataset
df = pd.read_csv(DATA_PATH)

# Selected features
features = [
    "IQ",
    "Communication_Skills",
    "CGPA",
    "Projects_Completed",
    "Prev_Sem_Result",
]

X = df[features]
y = df["Placement"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y,
)

# Model pipeline
model = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("classifier", DecisionTreeClassifier(
        max_depth=4,
        random_state=42,
        class_weight="balanced",
    )),
])

# Cross-validation on training data
cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

scoring = {
    "accuracy": "accuracy",
    "balanced_accuracy": "balanced_accuracy",
}

cv_scores = cross_validate(
    model,
    X_train,
    y_train,
    cv=cv,
    scoring=scoring,
    n_jobs=-1,
)

print("\nPlacement Decision Tree - Cross Validation")
print("=" * 50)

for metric in scoring:
    values = cv_scores[f"test_{metric}"]
    print(
        f"{metric}: {values.mean():.4f} "
        f"(+/- {values.std():.4f})"
    )

# Train final model
model.fit(X_train, y_train)

# Test model
y_pred = model.predict(X_test)

print("\nTest Set Results")
print("=" * 50)

print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
print(
    "Balanced Accuracy: "
    f"{balanced_accuracy_score(y_test, y_pred):.4f}"
)

print("\nClassification Report:")
print(classification_report(y_test, y_pred, zero_division=0))

print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))

# Save model and feature information
model_data = {
    "model": model,
    "features": features,
    "target": "Placement",
    "model_type": "DecisionTreeClassifier",
    "max_depth": 4,
}

joblib.dump(model_data, MODEL_PATH)

print(f"\nModel saved successfully: {MODEL_PATH}")
print("\nPlacement Decision Tree training completed!")
