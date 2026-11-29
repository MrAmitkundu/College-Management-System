
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# Load dataset
data = pd.read_csv("student_performance.csv")

# Input features
X = data[
    [
        "Attendance",
        "Assignment",
        "Internal Marks",
        "Previous Marks"
    ]
]

# Output column
y = data["Result"]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Create model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

# Train model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)

print("Accuracy:", accuracy_score(y_test, predictions))

# Save model
joblib.dump(model, "student_model.pkl")

print("Model trained successfully!")
print("Model saved as student_model.pkl")
