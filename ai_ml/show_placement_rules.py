
from pathlib import Path
import pandas as pd

from sklearn.tree import DecisionTreeClassifier, export_text

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

features = [
    "IQ",
    "Communication_Skills",
    "CGPA",
    "Projects_Completed",
    "Prev_Sem_Result",
]

X = df[features]
y = df["Placement"]

model = DecisionTreeClassifier(
    random_state=42,
    class_weight="balanced",
)

model.fit(X, y)

rules = export_text(
    model,
    feature_names=features,
    max_depth=5,
)

print("\nDecision Tree Placement Rules")
print("=" * 55)
print(rules)

print("\nTree Depth:", model.get_depth())
print("Number of Leaves:", model.get_n_leaves())

print("\nRule inspection completed!")
