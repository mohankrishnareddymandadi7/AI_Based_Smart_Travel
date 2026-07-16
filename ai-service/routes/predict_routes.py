"""
ai-service/routes/predict_routes.py
Flask Blueprint for traffic prediction endpoints.
"""

from flask import Blueprint, request
from predict import get_prediction
from utils.response_helper import success_response, error_response

predict_bp = Blueprint("predict", __name__)


@predict_bp.route("/predict", methods=["POST"])
def predict():
    """
    POST /predict
    Body: { "features": { hour, dayOfWeek, month, isWeekend, lat, lng,
                          temperature, humidity, windSpeed } }
    Returns traffic prediction with level, confidence, and speed estimate.
    """
    data = request.get_json(silent=True)

    if not data or "features" not in data:
        return error_response(
            "Request body must contain a 'features' object.", 400
        )

    features = data["features"]

    # Basic validation
    required = ["hour", "dayOfWeek", "month", "lat", "lng"]
    missing  = [f for f in required if f not in features]
    if missing:
        return error_response(
            f"Missing required feature fields: {', '.join(missing)}", 422
        )

    try:
        result = get_prediction(features)
        return success_response(result, "Traffic prediction generated.")
    except FileNotFoundError as e:
        return error_response(
            "Prediction model not found. Run train_model.py first.", 503, str(e)
        )
    except Exception as e:
        return error_response(f"Prediction failed: {str(e)}", 500)
