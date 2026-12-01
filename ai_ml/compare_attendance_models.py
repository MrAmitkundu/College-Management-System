
from pathlib import Path
import pandas as pd

from sklearn.base import clone
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    f1_score
)

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "Attendance_Prediction.csv")

groups = df["student_id"]
X = df.drop(
    columns=["attendance", "student_id", "absence_reason"]
)
y = df["attendance"]

numeric_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

categorical_features = X.select_dtypes(
    include=["object", "str", "category"]
).columns.tolist()

preprocessor = ColumnTransformer([
    ("numeric", Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ]), numeric_features),

    ("categorical", Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ]), categorical_features)
])

rf_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced"
    ))
])

baseline_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", DummyClassifier(strategy="most_frequent"))
])

cv = StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

results = []

for fold, (train_idx, test_idx) in enumerate(
    cv.split(X, y, groups), start=1
):
    X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
    y_train, y_test = y.iloc[train_idx], y.iloc[test_idx]

    for name, pipeline in [
        ("Random Forest", rf_pipeline),
        ("Baseline", baseline_pipeline)
    ]:
        model = clone(pipeline)
        model.fit(X_train, y_train)
        predictions = model.predict(X_test)

        results.append({
            "Fold": fold,
            "Model": name,
            "Accuracy": accuracy_score(y_test, predictions),
            "Balanced Accuracy": balanced_accuracy_score(
                y_test, predictions
            ),
            "F1 Score": f1_score(y_test, predictions)
        })

result_df = pd.DataFrame(results)

print("\nFive-fold Group Validation Results:")
print(result_df.to_string(index=False))

print("\nAverage Results:")
print(
    result_df.groupby("Model")[
        ["Accuracy", "Balanced Accuracy", "F1 Score"]
    ].mean().round(4)
)
