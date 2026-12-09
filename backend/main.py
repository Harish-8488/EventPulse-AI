
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal
import pandas as pd
import joblib
import os

# ============================================
# EVENTPULSE AI - BACKEND
# ============================================

app = FastAPI(
    title="Local Event Crowd Level Predictor",
    description="Predict crowd levels using Machine Learning",
    version="1.2"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

MODEL_PATH = os.path.join(
    BASE_DIR, "model", "crowd_model.joblib"
)

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        f"Trained model not found: {MODEL_PATH}"
    )

model = joblib.load(MODEL_PATH)


# ============================================
# EVENT INPUT VALIDATION
# ============================================

class EventDetails(BaseModel):

    event_type: Literal[
        "Concert", "Sports", "Exhibition",
        "Festival", "Conference"
    ]

    location_type: Literal["Indoor", "Outdoor"]

    day: Literal["Weekday", "Weekend"]

    weather: Literal["Sunny", "Cloudy", "Rainy"]

    expected_visitors: int = Field(
        ge=100, le=5000
    )

    event_duration: int = Field(
        ge=1, le=12
    )

    ticket_status: Literal[
        "Available", "Selling Fast", "Sold Out"
    ]


# ============================================
# HOME API
# ============================================

@app.get("/")
def home():

    return {
        "message": "EventPulse AI API is running!",
        "status": "Online",
        "model": "Random Forest Classifier",
        "version": "1.2"
    }


# ============================================
# CROWD PREDICTION API
# ============================================

@app.post("/predict")
def predict_crowd(event: EventDetails):

    input_data = pd.DataFrame([
        event.model_dump()
    ])

    prediction = model.predict(input_data)[0]

    probabilities = model.predict_proba(input_data)[0]

    confidence = {
        str(label): round(float(probability) * 100, 2)
        for label, probability in zip(
            model.classes_, probabilities
        )
    }

    return {
        "event_type": event.event_type,
        "predicted_crowd_level": str(prediction),
        "confidence": confidence,
        "message": f"Predicted crowd level: {prediction}"
    }


# ============================================
# MODEL INTELLIGENCE API
# ============================================

@app.get("/model-insights")
def model_insights():

    try:
        preprocessor = model.named_steps[
            "preprocessing"
        ]

        classifier = model.named_steps[
            "classifier"
        ]

        feature_names = (
            preprocessor.get_feature_names_out()
        )

        importance_values = (
            classifier.feature_importances_
        )

        original_features = [
            "event_type",
            "location_type",
            "day",
            "weather",
            "ticket_status",
            "expected_visitors",
            "event_duration"
        ]

        grouped_importance = {
            feature: 0.0
            for feature in original_features
        }

        for name, importance in zip(
            feature_names, importance_values
        ):

            name = str(name)

            for feature in original_features:

                categorical_prefix = (
                    f"categorical__{feature}_"
                )

                numerical_name = (
                    f"numerical__{feature}"
                )

                if (
                    name.startswith(categorical_prefix)
                    or name == numerical_name
                ):

                    grouped_importance[feature] += float(
                        importance
                    )

                    break

        total_importance = sum(
            grouped_importance.values()
        )

        if total_importance <= 0:
            raise ValueError(
                "Feature importance is unavailable."
            )

        features = []

        for feature, value in grouped_importance.items():

            percentage = (
                value / total_importance
            ) * 100

            features.append({
                "feature": feature.replace(
                    "_", " "
                ).title(),
                "importance": round(percentage, 2)
            })

        features.sort(
            key=lambda item: item["importance"],
            reverse=True
        )

        return {
            "status": "success",
            "model": "Random Forest Classifier",
            "total_features": len(features),
            "explanation": (
                "These values represent the overall "
                "importance of input features in the "
                "trained Random Forest model."
            ),
            "features": features
        }

    except Exception as error:

        return {
            "status": "error",
            "message": str(error)
        }


# ============================================
# MODEL PERFORMANCE API
# Results from the latest training evaluation
# ============================================

@app.get("/model-performance")
def model_performance():

    return {
        "status": "success",
        "model": "Random Forest Classifier",
        "training_records": 400,
        "testing_records": 100,
        "accuracy": 97.0,

        "classification_report": {
            "HIGH": {
                "precision": 0.98,
                "recall": 1.00,
                "f1_score": 0.99,
                "support": 55
            },
            "LOW": {
                "precision": 0.93,
                "recall": 0.93,
                "f1_score": 0.93,
                "support": 15
            },
            "MEDIUM": {
                "precision": 0.97,
                "recall": 0.93,
                "f1_score": 0.95,
                "support": 30
            }
        },

        "macro_average": {
            "precision": 0.96,
            "recall": 0.96,
            "f1_score": 0.96
        },

        "weighted_average": {
            "precision": 0.97,
            "recall": 0.97,
            "f1_score": 0.97
        },

        "confusion_matrix": {
            "labels": ["LOW", "MEDIUM", "HIGH"],
            "values": [
                [14, 1, 0],
                [1, 28, 1],
                [0, 0, 55]
            ]
        },

        "explanation": (
            "Evaluation results from the latest "
            "100-record test dataset."
        )
    }
