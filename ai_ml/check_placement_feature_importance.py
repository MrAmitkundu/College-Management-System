
from pathlib import Path
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

X = df.drop(columns=["Placement", "College_ID"])
y = df["Placement"]

numeric = X.select_dtypes(include="number").columns.tolist()
categorical = X.select_dtypes(
    include=["object", "str", "category"]
).columns.tolist()

preprocessor = ColumnTransformer([
    ("num", SimpleImputer(strategy="median"), numeric),
    ("cat", Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ]), categorical),
])

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1,
    )),
])

model.fit(X, y)

feature_names = model.named_steps[
    "preprocessor"
].get_feature_names_out()

importance = model.named_steps[
    "classifier"
].feature_importances_

result = pd.DataFrame({
    "Feature": feature_names,
    "Importance": importance,
})

result = result.sort_values(
    by="Importance",
    ascending=False,
)

print("\nRandom Forest Feature Importance")
print("=" * 50)
print(result.to_string(index=False))

print("\nFeature importance inspection completed!")
