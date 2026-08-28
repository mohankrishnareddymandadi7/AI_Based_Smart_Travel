import os
import pickle
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

CSV_FILE = "traffic.csv"
MODEL_FILE = "traffic_model.pkl"
FEATURE_FILE = "traffic_features.pkl"


def load_dataset():
    if not os.path.exists(CSV_FILE):
        print(f"ERROR: {CSV_FILE} not found.")
        return pd.DataFrame()

    df = pd.read_csv(CSV_FILE)
    df.columns = [c.strip().lower() for c in df.columns]

    # rename if needed
    rename_map = {
        "date_time": "datetime"
    }
    df = df.rename(columns=rename_map)

    # datetime handling
    if "datetime" in df.columns:
        df["datetime"] = pd.to_datetime(df["datetime"], errors="coerce")
    else:
        df["datetime"] = pd.date_range(start="2024-01-01", periods=len(df), freq="h")

    df["hour"] = df["datetime"].dt.hour.fillna(0).astype(int)
    df["day_of_week"] = df["datetime"].dt.dayofweek.fillna(0).astype(int)
    df["month"] = df["datetime"].dt.month.fillna(1).astype(int)

    # holiday handling
    if "holiday" not in df.columns:
        df["holiday"] = "None"

    df["holiday"] = df["holiday"].fillna("None").astype(str)
    df["is_holiday"] = df["holiday"].apply(
        lambda x: 0 if x.strip().lower() == "none" else 1
    )

    # numeric columns
    numeric_defaults = {
        "temp": 300.0,
        "rain_1h": 0.0,
        "snow_1h": 0.0,
        "clouds_all": 20.0,
        "traffic_volume": 1000.0
    }

    for col, default_val in numeric_defaults.items():
        if col not in df.columns:
            df[col] = default_val
        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(default_val)

    # categorical weather columns
    if "weather_main" not in df.columns:
        df["weather_main"] = "Clear"
    if "weather_description" not in df.columns:
        df["weather_description"] = "clear sky"

    df["weather_main"] = df["weather_main"].fillna("Clear").astype(str)
    df["weather_description"] = df["weather_description"].fillna("clear sky").astype(str)

    # create dummy variables
    weather_main_dummies = pd.get_dummies(df["weather_main"], prefix="weather_main")
    weather_desc_dummies = pd.get_dummies(df["weather_description"], prefix="weather_desc")

    df = pd.concat([df, weather_main_dummies, weather_desc_dummies], axis=1)

    return df


def get_feature_columns(df):
    base_features = [
        "temp",
        "rain_1h",
        "snow_1h",
        "clouds_all",
        "hour",
        "day_of_week",
        "month",
        "is_holiday"
    ]

    weather_main_cols = [col for col in df.columns if col.startswith("weather_main_")]
    weather_desc_cols = [col for col in df.columns if col.startswith("weather_desc_")]

    return base_features + weather_main_cols + weather_desc_cols


def main():
    df = load_dataset()

    if df.empty:
        print("Dataset is empty. Training stopped.")
        return

    target_col = "traffic_volume"
    feature_cols = get_feature_columns(df)

    # clean final dataset
    df = df.dropna(subset=[target_col])

    X = df[feature_cols].copy()
    y = df[target_col].copy()

    # convert all feature columns to numeric
    X = X.apply(pd.to_numeric, errors="coerce")
    y = pd.to_numeric(y, errors="coerce")

    # remove bad rows
    valid_idx = X.notnull().all(axis=1) & y.notnull()
    X = X.loc[valid_idx]
    y = y.loc[valid_idx]

    print("Final dataset shape:", X.shape)
    print("Total features:", len(feature_cols))

    if len(X) == 0:
        print("No valid rows left after cleaning. Training stopped.")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=200,
        random_state=42
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    with open(MODEL_FILE, "wb") as f:
        pickle.dump(model, f)

    with open(FEATURE_FILE, "wb") as f:
        pickle.dump(feature_cols, f)

    print("\nTraffic model trained successfully.")
    print(f"Rows used: {len(X)}")
    print(f"Train rows: {len(X_train)}")
    print(f"Test rows: {len(X_test)}")
    print(f"MAE: {round(mae, 2)}")
    print(f"R2 Score: {round(r2, 4)}")
    print(f"Saved model: {MODEL_FILE}")
    print(f"Saved features: {FEATURE_FILE}")


if __name__ == "__main__":
    main()