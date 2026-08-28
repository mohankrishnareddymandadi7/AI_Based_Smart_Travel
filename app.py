from flask import Flask, jsonify, render_template, request, flash, Response, send_file
import os
import sqlite3
import pickle
import pandas as pd
from datetime import datetime
from api_fetch import (
    get_weather_data,
    get_weather_data_by_coordinates,
    get_weather_bundle,
    get_weather_bundle_by_coordinates,
    get_route_data,
)
from detector import video_detection_frames

app = Flask(__name__)
app.secret_key = "traffic_secret"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_FILE = os.path.join(BASE_DIR, "traffic_model.pkl")
FEATURE_FILE = os.path.join(BASE_DIR, "traffic_features.pkl")
DB_NAME = os.path.join(BASE_DIR, "traffic_app.db")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ---------------- LOAD MODEL (safe) ---------------- #
model = None
FEATURES = []
try:
    if os.path.exists(MODEL_FILE) and os.path.exists(FEATURE_FILE):
        with open(MODEL_FILE, "rb") as f:
            model = pickle.load(f)
        with open(FEATURE_FILE, "rb") as f:
            FEATURES = pickle.load(f)
        print("Model Loaded")
    else:
        print("Model or feature file not found. Continue without ML model.")
except Exception as e:
    print("Warning: failed to load model or features:", e)
    model = None
    FEATURES = []


# ---------------- DATABASE ---------------- #
def init_db():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        city TEXT,
        predicted REAL,
        level TEXT,
        created_at TEXT
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS route_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source TEXT,
        destination TEXT,
        weather_city TEXT,
        temperature REAL,
        weather_main TEXT,
        distance_km REAL,
        duration_min REAL,
        traffic_score REAL,
        traffic_level TEXT,
        created_at TEXT
    )
    """)

    conn.commit()
    conn.close()


def save_history(city, value, level):
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("DELETE FROM history")

    cur.execute("""
    INSERT INTO history (city, predicted, level, created_at)
    VALUES (?, ?, ?, ?)
    """, (
        city,
        value,
        level,
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))

    conn.commit()
    conn.close()


def get_history():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("SELECT * FROM history ORDER BY id DESC LIMIT 1")
    rows = cur.fetchall()

    conn.close()
    return rows


def save_route_history(source, destination, weather_city, temperature, weather_main,
                       distance_km, duration_min, traffic_score, traffic_level):
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("DELETE FROM route_history")

    cur.execute("""
    INSERT INTO route_history
    (source, destination, weather_city, temperature, weather_main, distance_km, duration_min, traffic_score, traffic_level, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        source,
        destination,
        weather_city,
        temperature,
        weather_main,
        distance_km,
        duration_min,
        traffic_score,
        traffic_level,
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))

    conn.commit()
    conn.close()


def get_route_history():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("""
    SELECT id, source, destination, weather_city, temperature, weather_main,
           distance_km, duration_min, traffic_score, traffic_level, created_at
    FROM route_history
    ORDER BY id DESC
    LIMIT 1
    """)
    rows = cur.fetchall()

    conn.close()
    return rows


# ---------------- HELPERS ---------------- #
def get_traffic_level(val):
    if val < 1500:
        return "Low"
    elif val < 3000:
        return "Moderate"
    elif val < 5000:
        return "High"
    else:
        return "Very High"


def prepare_input(weather):
    now = datetime.now()

    data = {
        "temp": float(weather.get("temp_k", 300)),
        "rain_1h": float(weather.get("rain_1h", 0)),
        "snow_1h": float(weather.get("snow_1h", 0)),
        "clouds_all": float(weather.get("clouds_all", 0)),
        "hour": now.hour,
        "day_of_week": now.weekday(),
        "month": now.month,
        "is_holiday": 0
    }

    for col in FEATURES:
        if col not in data:
            data[col] = 0

    weather_main = weather.get("weather_main", "Clear")
    col_name = f"weather_main_{weather_main}"

    if col_name in data:
        data[col_name] = 1

    df = pd.DataFrame([data])
    return df[FEATURES]


# ---------------- HOME ROUTE ---------------- #
@app.route("/")
def home():
    history = get_history()

    total_predictions = len(history)
    avg_traffic = 0

    if history:
        avg_traffic = round(sum(r[2] for r in history) / len(history), 2)

    chart_values = [0, 0, 0, 0]
    for r in history:
        lvl = r[3]
        if lvl == "Low":
            chart_values[0] += 1
        elif lvl == "Moderate":
            chart_values[1] += 1
        elif lvl == "High":
            chart_values[2] += 1
        elif lvl == "Very High":
            chart_values[3] += 1

    latest_weather = get_weather_data("Vijayawada")

    return render_template(
        "dashboard.html",
        total_predictions=total_predictions,
        avg_traffic=avg_traffic,
        model_mae="Loaded",
        dataset_rows="CSV Used",
        latest_weather=latest_weather,
        chart_values=chart_values,
        sample_data=[]
    )


@app.route("/location-data")
def location_data():
    try:
        latitude = float(request.args["lat"])
        longitude = float(request.args["lon"])
        if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
            raise ValueError("coordinates out of range")
    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "Invalid location coordinates"}), 400

    weather = get_weather_bundle_by_coordinates(latitude, longitude)
    if not weather:
        return jsonify({"error": "Weather unavailable for this location"}), 502

    prediction = float(model.predict(prepare_input(weather))[0]) if model else 0.0
    return jsonify({
        "weather": weather,
        "traffic": round(prediction, 2),
        "level": get_traffic_level(prediction)
    })


@app.route("/traffic", methods=["GET", "POST"])
def traffic():
    result = None
    history = get_history()

    if request.method == "POST":
        city = request.form.get("city", "").strip()

        weather = get_weather_data(city)


        if weather:
            X = prepare_input(weather)
            if model:
                pred = float(model.predict(X)[0])
            else:
                pred = 0.0

            level = get_traffic_level(pred)

            save_history(city, round(pred, 2), level)

            result = {
                "city": city,
                "traffic": round(pred, 2),
                "level": level,
                "temp": weather.get("temp_c"),
                "weather": weather.get("weather_main")
            }

            history = get_history()
        else:
            flash("Weather API error")

    return render_template("traffic.html", result=result, history=history)


@app.route("/weather", methods=["GET", "POST"])
def weather():
    data = None

    if request.method == "POST":
        city = request.form.get("city", "").strip()
        data = get_weather_bundle(city)

    return render_template("weather.html", data=data)


@app.route("/route", methods=["GET", "POST"])
def route():
    route_result = None
    route_history = get_route_history()

    if request.method == "POST":
        source = request.form.get("source", "").strip()
        destination = request.form.get("destination", "").strip()
        city = request.form.get("city", "").strip()

        src_query = f"{source}, {city}" if city else source
        dst_query = f"{destination}, {city}" if city else destination

        route_data = get_route_data(src_query, dst_query)

        weather = get_weather_data(destination)
        if not weather and city:
            weather = get_weather_data(city)

        if route_data and weather:
            X = prepare_input(weather)

            distance = float(route_data["distance_km"])
            duration = float(route_data["duration_min"])
            if model:
                base_pred = float(model.predict(X)[0])
            else:
                base_pred = 0.0

            traffic_score = base_pred + (distance * 2) + (duration * 1.5)
            level = get_traffic_level(traffic_score)

            if level == "Low":
                route_color = "green"
            elif level == "Moderate":
                route_color = "orange"
            elif level == "High":
                route_color = "red"
            else:
                route_color = "darkred"

            save_route_history(
                source=route_data["source"]["name"],
                destination=route_data["destination"]["name"],
                weather_city=weather.get("city"),
                temperature=weather.get("temp_c"),
                weather_main=weather.get("weather_main"),
                distance_km=round(distance, 2),
                duration_min=round(duration, 2),
                traffic_score=round(traffic_score, 2),
                traffic_level=level
            )

            route_result = {
                "source": route_data["source"]["name"],
                "destination": route_data["destination"]["name"],
                "distance": round(distance, 2),
                "time": round(duration, 2),
                "traffic": round(traffic_score, 2),
                "level": level,
                "lat1": float(route_data["source"]["lat"]),
                "lon1": float(route_data["source"]["lon"]),
                "lat2": float(route_data["destination"]["lat"]),
                "lon2": float(route_data["destination"]["lon"]),
                "geometry": route_data["geometry"],
                "route_color": route_color,
                "weather_city": weather.get("city"),
                "temp_c": weather.get("temp_c"),
                "weather_main": weather.get("weather_main"),
                "clouds_all": weather.get("clouds_all"),
                "rain_1h": weather.get("rain_1h"),
                "instructions": route_data.get("instructions", [])
            }

            route_history = get_route_history()
        else:
            flash("Route or weather not found")

    return render_template("route.html", route_result=route_result, route_history=route_history)


@app.route("/video", methods=["GET", "POST"])
def video():
    video_file = None

    if request.method == "POST":
        file = request.files.get("video")

        if file and file.filename:
            video_path = os.path.join(UPLOAD_FOLDER, file.filename)
            file.save(video_path)
            video_file = file.filename
        else:
            flash("Please upload a video file")

    return render_template("video.html", video_file=video_file)


@app.route("/video_feed/<filename>")
def video_feed(filename):
    video_path = os.path.join(UPLOAD_FOLDER, filename)
    return Response(
        video_detection_frames(video_path),
        mimetype="multipart/x-mixed-replace; boundary=frame"
    )


@app.route("/export_route_history")
def export_route_history():
    rows = get_route_history()

    columns = [
        "id", "source", "destination", "weather_city", "temperature",
        "weather_main", "distance_km", "duration_min",
        "traffic_score", "traffic_level", "created_at"
    ]

    df = pd.DataFrame(rows, columns=columns)
    export_file = os.path.join(BASE_DIR, "route_history_export.csv")
    df.to_csv(export_file, index=False)

    return send_file(export_file, as_attachment=True)


@app.route("/export_history")
def export_history():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()
    cur.execute("SELECT id, city, predicted, level, created_at FROM history ORDER BY id DESC")
    rows = cur.fetchall()
    conn.close()

    columns = ["id", "city", "predicted", "level", "created_at"]
    df = pd.DataFrame(rows, columns=columns)
    export_file = os.path.join(BASE_DIR, "history_export.csv")
    df.to_csv(export_file, index=False)

    return send_file(export_file, as_attachment=True)


if __name__ == "__main__":
    init_db()
    app.run(debug=True)