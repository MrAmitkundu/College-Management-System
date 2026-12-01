
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).parent
df = pd.read_csv(BASE_DIR / "college_student_placement_dataset.csv")

target = "Placement"
X = df.drop(columns=[target, "College_ID"])

print("Dataset shape:", df.shape)
print("\nTarget distribution:")
print(df[target].value_counts())

print("\nFeature-wise inspection")
print("=" * 55)

for col in X.columns:
    print(f"\nFeature: {col}")
    print("Unique values:", X[col].nunique())
    print("Missing values:", X[col].isna().sum())

    if pd.api.types.is_numeric_dtype(X[col]):
        print(
            df.groupby(target)[col]
            .agg(["min", "mean", "median", "max"])
            .round(3)
        )
    else:
        print(
            pd.crosstab(
                X[col],
                df[target],
                normalize="index"
            ).round(3)
        )

# Check duplicate feature rows with conflicting targets
duplicate_features = X.duplicated(keep=False)

duplicate_check = df.loc[duplicate_features].groupby(
    list(X.columns), dropna=False
)[target].nunique()

print("\nDuplicate feature combinations with conflicting targets:")
print((duplicate_check > 1).sum())

print("\nPlacement relationship checks")
print("=" * 55)

# Communication skill vs placement
print("\nCommunication Skills:")
print(pd.crosstab(
    df["Communication_Skills"],
    df["Placement"],
    normalize="index"
).round(3))

# CGPA vs placement
print("\nCGPA ranges:")
df["CGPA_Range"] = pd.cut(
    df["CGPA"],
    bins=[0, 6, 7, 8, 9, 11]
)

print(pd.crosstab(
    df["CGPA_Range"],
    df["Placement"],
    normalize="index"
).round(3))

# Previous semester result vs placement
print("\nPrevious Semester Result ranges:")
df["Prev_Result_Range"] = pd.cut(
    df["Prev_Sem_Result"],
    bins=[0, 5, 6, 7, 8, 9, 11]
)

print(pd.crosstab(
    df["Prev_Result_Range"],
    df["Placement"],
    normalize="index"
).round(3))

print("\nLeakage inspection completed!")
