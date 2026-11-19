import pandas as pd
import numpy as np
from io import BytesIO

from fastapi import APIRouter, UploadFile, File, HTTPException

from ..services.prediction_service import predict_intrusion
from ..services.features import FEATURE_COLUMNS


router = APIRouter(
    prefix="/api",
    tags=["Network Intrusion Detection"]
)


@router.post("/predict")
async def predict_file(file: UploadFile = File(...)):

    # Check file extension
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported."
        )

    try:
        # Read uploaded CSV
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        df = pd.read_csv(
            BytesIO(contents),
            low_memory=False
        )

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="CSV file contains no records."
            )

        # Check required features
        missing_features = [
            col for col in FEATURE_COLUMNS
            if col not in df.columns
        ]

        if missing_features:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Missing required features",
                    "missing_features": missing_features
                }
            )

        # Select required features
        input_df = df[FEATURE_COLUMNS].copy()

        # Convert features to numeric
        for col in FEATURE_COLUMNS:
            input_df[col] = pd.to_numeric(
                input_df[col],
                errors="coerce"
            )

        # Handle infinity values
        input_df = input_df.replace(
            [np.inf, -np.inf],
            np.nan
        )

        # Check missing values
        if input_df.isnull().any().any():
            raise HTTPException(
                status_code=400,
                detail="CSV contains missing or invalid feature values."
            )

        # Run prediction
        predictions = predict_intrusion(input_df)

        # Calculate statistics
        total_records = len(predictions)

        benign_count = sum(
            result["predicted_attack"] == "BENIGN"
            for result in predictions
        )

        attack_count = total_records - benign_count

        # Count attack types
        attack_summary = {}

        for result in predictions:
            label = result["predicted_attack"]

            attack_summary[label] = (
                attack_summary.get(label, 0) + 1
            )

        return {
            "filename": file.filename,
            "total_records": total_records,
            "benign_records": benign_count,
            "attack_records": attack_count,
            "attack_summary": attack_summary,
            "predictions": predictions
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )