
from pathlib import Path
import pandas as pd

from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.metrics import make_scorer, precision_score, recall_score, f1_score

# Dataset path
BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

# Remove target and identifier
X = df.drop(columns=["Placement", "College_ID"])
y = df["Placement"]

# Identify columns
numeric = X.select_dtypes(include="number").columns.tolist()
categorical = X.select_dtypes(
    include=["object", "str", "category"]
).columns.tolist()

# Preprocessing
preprocessor = ColumnTransformer([
    ("num", Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ]), numeric),

    ("cat", Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ]), categorical),
])

# Models
models = {
    "Logistic Regression": LogisticRegression(
        max_iter=2000,
        class_weight="balanced",
        random_state=42,
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1,
    ),

    "Baseline": DummyClassifier(strategy="most_frequent"),
}

# Five-fold stratified cross-validation
cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

# Metrics: Yes is the positive class
scoring = {
    "accuracy": "accuracy",
    "balanced_accuracy": "balanced_accuracy",
    "precision": make_scorer(
        precision_score, pos_label="Yes", zero_division=0
    ),
    "recall": make_scorer(
        recall_score, pos_label="Yes", zero_division=0
    ),
    "f1": make_scorer(
        f1_score, pos_label="Yes", zero_division=0
    ),
}

# Run validation
for name, classifier in models.items():

    pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", classifier),
    ])

    scores = cross_validate(
        pipeline,
        X,
        y,
        cv=cv,
        scoring=scoring,
        n_jobs=-1,
    )

    print(f"\n{name} - Five-fold Results")
    print("-" * 40)

    for metric in scoring:
        values = scores[f"test_{metric}"]

        print(
            f"{metric}: "
            f"{values.mean():.4f} "
            f"(+/- {values.std():.4f})"
        )

print("\nPlacement validation completed!")
