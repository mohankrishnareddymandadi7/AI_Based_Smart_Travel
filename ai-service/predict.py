"""
ai-service/predict.py
Traffic prediction logic using the trained Random Forest model.
Loaded once at startup for performance.
"""

import os
import joblib
import numpy as np
from utils.preprocess import build_feature_vector, get_speed_estimate, level_to_label

# ── Model Loading ─────────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model", "traffic_model.pkl")
_model = None


def load_model():
    """Load the trained model from disk (called once at app startup)."""
    global _model
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model file not found at {MODEL_PATH}. "
            "Please run: python model/train_model.py"
        )
    _model = joblib.load(MODEL_PATH)
    print(f"✅ Traffic model loaded from {MODEL_PATH}")


def get_prediction(features: dict) -> dict:
    """
    Run inference on the provided feature dict.

    Args:
        features: dict with traffic context features

    Returns:
        dict with trafficLevel (int), trafficLabel (str),
        confidence (float), speed (int), probabilities (list)
    """
    global _model

    if _model is None:
        raise RuntimeError("Traffic model is not loaded. Call load_model() first.")

    feature_vector = build_feature_vector(features)

    # Predict class and class probabilities
    traffic_level   = int(_model.predict(feature_vector)[0])
    probabilities   = _model.predict_proba(feature_vector)[0].tolist()
    confidence      = float(max(probabilities))
    speed           = get_speed_estimate(traffic_level)
    label           = level_to_label(traffic_level)

    return {
        "trafficLevel":  traffic_level,
        "trafficLabel":  label,
        "confidence":    round(confidence, 4),
        "speed":         speed,
        "probabilities": [round(p, 4) for p in probabilities],
        "vehicleCount":  None  # Vehicle count requires live camera; set via detection
    }
