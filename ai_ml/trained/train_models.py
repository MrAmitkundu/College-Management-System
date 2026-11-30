import os
import joblib

# Create trained folder if it does not exist
os.makedirs("ml_models/trained", exist_ok=True)

# Save attendance model
joblib.dump(attendance_model, "ml_models/trained/attendance_model.pkl")

# Save placement model
joblib.dump(placement_model, "ml_models/trained/placement_model.pkl")

# Save marks model
joblib.dump(marks_model, "ml_models/trained/marks_model.pkl")