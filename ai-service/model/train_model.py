"""
ai-service/model/train_model.py
Train and serialize the Random Forest traffic prediction model.
Run this script once to generate traffic_model.pkl

Usage:
    python model/train_model.py
"""

import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

# ── Synthetic Training Data Generator ────────────────────────────────
def generate_training_data(n_samples: int = 5000):
    """
    Generate synthetic traffic data with realistic patterns.
    Features: hour, dayOfWeek, month, isWeekend, isRushHour, isNight,
              lat, lng, temperature, humidity, windSpeed
    Labels: 0=Free Flow, 1=Light, 2=Moderate, 3=Heavy, 4=Severe
    """
    np.random.seed(42)

    hours      = np.random.randint(0, 24, n_samples)
    days       = np.random.randint(0, 7,  n_samples)
    months     = np.random.randint(1, 13, n_samples)
    is_weekend = (days >= 5).astype(float)
    is_rush    = (((hours >= 7) & (hours <= 9)) | ((hours >= 17) & (hours <= 20))).astype(float)
    is_night   = ((hours < 6) | (hours >= 22)).astype(float)
    lats       = np.random.uniform(8.0,  37.0, n_samples)   # India bounding box
    lngs       = np.random.uniform(68.0, 97.0, n_samples)
    temps      = np.random.uniform(10.0, 45.0, n_samples)
    humidities = np.random.uniform(20.0, 95.0, n_samples)
    winds      = np.random.uniform(0.0,  20.0, n_samples)

    X = np.column_stack([
        hours, days, months, is_weekend, is_rush, is_night,
        lats, lngs, temps, humidities, winds
    ])

    # Rule-based labeling with realistic traffic patterns
    labels = np.zeros(n_samples, dtype=int)
    for i in range(n_samples):
        score = 0
        if is_rush[i]:    score += 2
        if not is_weekend[i] and 8 <= hours[i] <= 18: score += 1
        if is_night[i]:   score -= 2
        if is_weekend[i]: score -= 1
        if temps[i] > 40: score += 1   # Extreme heat causes slowdowns
        if winds[i] > 15: score += 1   # High wind reduces speed
        # Add some noise
        score += np.random.randint(-1, 2)
        labels[i] = int(np.clip(score, 0, 4))

    return X, labels


def train():
    print("-> Generating training data...")
    X, y = generate_training_data(8000)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print("-> Training Random Forest classifier...")
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc    = accuracy_score(y_test, y_pred)

    print(f"\n[OK] Model Accuracy: {acc:.4f} ({acc * 100:.2f}%)")
    print("\n[-] Classification Report:")
    print(classification_report(
        y_test, y_pred,
        target_names=["Free Flow", "Light", "Moderate", "Heavy", "Severe"]
    ))

    model_path = os.path.join(os.path.dirname(__file__), "traffic_model.pkl")
    joblib.dump(model, model_path)
    print(f"\n[OK] Model saved to: {model_path}")


if __name__ == "__main__":
    train()
