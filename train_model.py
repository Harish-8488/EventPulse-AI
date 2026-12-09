
import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# 1. Load cleaned dataset
BASE_DIR = os.path.dirname(__file__)

data_path = os.path.join(
    BASE_DIR, "dataset", "cleaned_dataset.csv"
)

df = pd.read_csv(data_path)

# 2. Separate input features and target
X = df.drop("crowd_level", axis=1)
y = df["crowd_level"]

# 3. Identify categorical and numerical columns
categorical_columns = [
    "event_type",
    "location_type",
    "day",
    "weather",
    "ticket_status"
]

numerical_columns = [
    "expected_visitors",
    "event_duration"
]

# 4. Convert text categories into numbers
preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_columns
        ),
        ("numerical", "passthrough", numerical_columns)
    ]
)

# 5. Create Random Forest model
random_forest = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    class_weight="balanced"
)

# 6. Create complete ML pipeline
model = Pipeline(
    steps=[
        ("preprocessing", preprocessor),
        ("classifier", random_forest)
    ]
)

# 7. Split dataset into training and testing
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# 8. Train the model
print("Training Random Forest model...")

model.fit(X_train, y_train)

# 9. Make predictions
predictions = model.predict(X_test)

# 10. Evaluate model
accuracy = accuracy_score(y_test, predictions)

print("\n----- MODEL RESULTS -----")
print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        predictions,
        zero_division=0
    )
)

print("\nConfusion Matrix:")
print(
    confusion_matrix(
        y_test,
        predictions,
        labels=["LOW", "MEDIUM", "HIGH"]
    )
)

# 11. Save trained model
model_folder = os.path.join(BASE_DIR, "model")
os.makedirs(model_folder, exist_ok=True)

model_path = os.path.join(
    model_folder, "crowd_model.joblib"
)

joblib.dump(model, model_path)

print("\nModel saved successfully!")
print("Saved at:", model_path)
