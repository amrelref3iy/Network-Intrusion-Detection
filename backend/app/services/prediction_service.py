import os
import joblib
import pandas as pd

from .features import FEATURE_COLUMNS


# Project directory
BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../")
)

# Models directory
MODEL_PATH = os.path.join(BASE_DIR, "models")

# Load trained model
model = joblib.load(
    os.path.join(MODEL_PATH, "xgboost_model.pkl")
)

# Load Label Encoder
label_encoder = joblib.load(
    os.path.join(MODEL_PATH, "label_encoder.pkl")
)


def predict_intrusion(input_data):

    # Convert input into DataFrame
    if isinstance(input_data, pd.DataFrame):
        input_df = input_data.copy()
    else:
        input_df = pd.DataFrame(input_data)

    # Check required features
    missing_features = [
        col for col in FEATURE_COLUMNS
        if col not in input_df.columns
    ]

    if missing_features:
        raise ValueError(
            f"Missing features: {missing_features}"
        )

    # Keep the same feature order used during training
    input_df = input_df[FEATURE_COLUMNS]

    # Make predictions
    predictions = model.predict(input_df)

    # Convert encoded labels to original labels
    predicted_labels = label_encoder.inverse_transform(
        predictions.astype(int)
    )

    # Get prediction probabilities
    probabilities = model.predict_proba(input_df)

    confidence = probabilities.max(axis=1) * 100

    results = []

    for label, score in zip(predicted_labels, confidence):

        results.append({
            "predicted_attack": str(label),
            "confidence": round(float(score), 2)
        })

    return results