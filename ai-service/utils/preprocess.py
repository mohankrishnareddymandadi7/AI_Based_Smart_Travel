"""
ai-service/utils/preprocess.py
Feature preprocessing and normalization for traffic prediction model.
"""

import numpy as np


# Traffic speed estimates by level (km/h)
SPEED_BY_LEVEL = {
    0: 80,   # Free Flow
    1: 60,   # Light
    2: 40,   # Moderate
    3: 20,   # Heavy
    4: 5     # Severe
}


def build_feature_vector(features: dict) -> np.ndarray:
    """
    Convert raw feature dict from the API into a numpy array
    suitable for the trained scikit-learn model.

    Feature order must match the training schema exactly.

    Args:
        features: dict with keys: hour, dayOfWeek, month, isWeekend,
                  lat, lng, temperature, humidity, windSpeed

    Returns:
        numpy array of shape (1, 9)
    """
    hour        = float(features.get("hour",       12))
    day_of_week = float(features.get("dayOfWeek",  1))
    month       = float(features.get("month",      6))
    is_weekend  = float(bool(features.get("isWeekend", False)))
    lat         = float(features.get("lat",        0.0))
    lng         = float(features.get("lng",        0.0))

    # Use median fallbacks for missing weather data
    temperature = float(features.get("temperature") or 25.0)
    humidity    = float(features.get("humidity")    or 60.0)
    wind_speed  = float(features.get("windSpeed")   or 5.0)

    # Derived features for richer signal
    is_rush_hour = float(
        (7 <= hour <= 9) or (17 <= hour <= 20)
    )
    is_night = float(hour < 6 or hour >= 22)

    feature_vector = np.array([[
        hour,
        day_of_week,
        month,
        is_weekend,
        is_rush_hour,
        is_night,
        lat,
        lng,
        temperature,
        humidity,
        wind_speed
    ]])

    return feature_vector


def get_speed_estimate(traffic_level: int) -> int:
    """Return typical speed in km/h for a given traffic level."""
    return SPEED_BY_LEVEL.get(traffic_level, 40)


def level_to_label(level: int) -> str:
    """Convert integer traffic level to human-readable label."""
    labels = ["Free Flow", "Light", "Moderate", "Heavy", "Severe"]
    return labels[level] if 0 <= level < len(labels) else "Unknown"
