
from pathlib import Path
import pandas as pd

DATASET_DIR = Path(__file__).parent

for file in DATASET_DIR.glob("*.csv"):
    print("\n" + "=" * 60)
    print("DATASET:", file.name)

    try:
        df = pd.read_csv(file)

        print("Rows and Columns:", df.shape)
        print("\nColumn Names:")
        print(df.columns.tolist())

        print("\nMissing Values:")
        print(df.isnull().sum())

        print("\nFirst 5 Rows:")
        print(df.head())

    except Exception as error:
        print("Error:", error)
