
from pathlib import Path
import pandas as pd

from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

# Top five important features
selected_features = [
    "IQ",
    "Communication_Skills",
    "CGPA",
    "Projects_Completed",
    "Prev_Sem_Result",
]

X = df[selected_features]
y = df["Placement"]

pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("classifier", RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1,
    )),
])

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

scoring = {
    "accuracy": "accuracy",
    "balanced_accuracy": "balanced_accuracy",
}

scores = cross_validate(
    pipeline,
    X,
    y,
    cv=cv,
    scoring=scoring,
    n_jobs=-1,
)

print("\nTop Five Features - Random Forest")
print("-" * 45)

for metric in scoring:
    values = scores[f"test_{metric}"]
    print(
        f"{metric}: {values.mean():.4f} "
        f"(+/- {values.std():.4f})"
    )

print("\nFeature testing completed!")
