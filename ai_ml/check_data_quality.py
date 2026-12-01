
from pathlib import Path
import pandas as pd

DATASET_DIR = Path(__file__).parent

target_columns = {
    "Attendance_Prediction.csv": "attendance",
    "college_student_placement_dataset.csv": "Placement",
    "Student_Marks.csv": "Marks",
}

for filename, target in target_columns.items():
    file = DATASET_DIR / filename

    print("\n" + "=" * 65)
    print("DATASET:", filename)

    df = pd.read_csv(file)

    print("Total Rows:", len(df))
    print("Duplicate Rows:", df.duplicated().sum())
    print("Target Column:", target)

    print("\nTarget Distribution:")
    print(df[target].value_counts(dropna=False))

    print("\nTarget Percentage:")
    print(df[target].value_counts(normalize=True, dropna=False) * 100)

    print("\nData Types:")
    print(df.dtypes)

    if filename == "Attendance_Prediction.csv":
        print("\nStudent ID Analysis:")
        print("Unique IDs:", df["student_id"].nunique())
        print("Duplicate ID Rows:", df["student_id"].duplicated().sum())
        print("Student ID Type:", df["student_id"].dtype)

    if filename == "Student_Marks.csv":
        print("\nMarks Summary:")
        print(df[["time_study", "number_courses", "Marks"]].describe())

print("\nData quality check completed!")
