
from pathlib import Path
import pandas as pd

from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.tree import DecisionTreeClassifier

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

selected_features = [
    "IQ",
    "Communication_Skills",
    "CGPA",
    "Projects_Completed",
    "Prev_Sem_Result",
]

X = df[selected_features]
y = df["Placement"]

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

scoring = {
    "accuracy": "accuracy",
    "balanced_accuracy": "balanced_accuracy",
}

print("\nDecision Tree Depth Comparison")
print("=" * 55)

for depth in range(1, 6):

    model = DecisionTreeClassifier(
        max_depth=depth,
        random_state=42,
        class_weight="balanced",
    )

    scores = cross_validate(
        model,
        X,
        y,
        cv=cv,
        scoring=scoring,
        n_jobs=-1,
    )

    accuracy = scores["test_accuracy"]
    balanced = scores["test_balanced_accuracy"]

    print(f"\nMax Depth: {depth}")
    print(
        f"Accuracy: {accuracy.mean():.4f} "
        f"(+/- {accuracy.std():.4f})"
    )
    print(
        f"Balanced Accuracy: {balanced.mean():.4f} "
        f"(+/- {balanced.std():.4f})"
    )

print("\nDepth comparison completed!")
