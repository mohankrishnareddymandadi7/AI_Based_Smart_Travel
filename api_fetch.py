import os
import requests

API_KEY = os.getenv("OPENWEATHER_API_KEY", "")


def _weather_result(data, fallback_city="Your location"):
    if str(data.get("cod")) != "200":
        return None

    return {
        "city": data.get("name", fallback_city),
        "lat": data.get("coord", {}).get("lat"),
        "lon": data.get("coord", {}).get("lon"),
        "temp_k": float(data["main"]["temp"]),
        "temp_c": round(float(data["main"]["temp"]) - 273.15, 2),
        "weather_main": data["weather"][0]["main"],
        "clouds_all": float(data["clouds"]["all"]),
        "rain_1h": float(data.get("rain", {}).get("1h", 0)),
        "snow_1h": float(data.get("snow", {}).get("1h", 0))
    }


def get_weather_data(city):
    try:
        url = "https://api.openweathermap.org/data/2.5/weather"
        params = {
            "q": city,
            "appid": API_KEY
        }

        response = requests.get(url, params=params, timeout=10)
        data = response.json()

        print("WEATHER:", data)

        return _weather_result(data, city)

    except Exception as e:
        print("Weather Error:", e)
        return None


def _forecast_result(data):
    labels = {0: "Clear", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Foggy", 48: "Foggy", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 71: "Snow", 73: "Snow", 75: "Heavy snow", 80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm"}
    daily = data.get("daily", {})
    return [{
        "date": date,
        "temp_c": round(float(temp), 1),
        "weather_main": labels.get(code, "Clear"),
        "description": labels.get(code, "Clear"),
        "humidity": 0,
        "rain_chance": int(rain_chance or 0)
    } for date, temp, code, rain_chance in zip(
        daily.get("time", []), daily.get("temperature_2m_max", []),
        daily.get("weather_code", []), daily.get("precipitation_probability_max", [])
    )]


def get_weather_forecast(latitude, longitude):
    try:
        response = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "daily": "temperature_2m_max,weather_code,precipitation_probability_max",
                "forecast_days": 7,
                "timezone": "auto"
            },
            timeout=10
        )
        return _forecast_result(response.json())
    except Exception as e:
        print("Forecast Error:", e)
        return []


def get_weather_bundle_by_coordinates(latitude, longitude):
    weather = get_weather_data_by_coordinates(latitude, longitude)
    if not weather:
        return None
    weather["forecast"] = get_weather_forecast(latitude, longitude)
    return weather


def get_weather_bundle(city):
    weather = get_weather_data(city)
    if not weather:
        return None
    weather["forecast"] = get_weather_forecast(weather.get("lat"), weather.get("lon"))
    return weather


def simplify_instruction(step):
    maneuver = step.get("maneuver", {})
    step_name = step.get("name", "")
    distance = round(float(step.get("distance", 0)), 1)
    mtype = maneuver.get("type", "")
    modifier = maneuver.get("modifier", "")

    if mtype == "turn":
        if modifier:
            return f"Take {modifier} and continue {distance} m on {step_name or 'the road'}"
        return f"Turn and continue {distance} m on {step_name or 'the road'}"

    if mtype == "depart":
        return f"Start from source and continue {distance} m on {step_name or 'the road'}"

    if mtype == "arrive":
        return "You have reached the destination"

    if mtype == "roundabout":
        return f"Enter roundabout and continue {distance} m"

    if mtype == "new name":
        return f"Continue {distance} m on {step_name or 'the road'}"

    if mtype == "continue":
        if modifier:
            return f"Continue {modifier} for {distance} m on {step_name or 'the road'}"
        return f"Continue {distance} m on {step_name or 'the road'}"

    if modifier:
        return f"{modifier.title()} for {distance} m on {step_name or 'the road'}"

    return f"Continue {distance} m on {step_name or 'the road'}"


def get_route_data(src, dst):
    try:
        headers = {"User-Agent": "traffic-app"}

        geo1 = requests.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": src, "format": "json", "limit": 1},
            headers=headers,
            timeout=10
        ).json()

        if not geo1:
            return None

        geo2 = requests.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": dst, "format": "json", "limit": 1},
            headers=headers,
            timeout=10
        ).json()

        if not geo2:
            return None

        lat1 = geo1[0]["lat"]
        lon1 = geo1[0]["lon"]
        lat2 = geo2[0]["lat"]
        lon2 = geo2[0]["lon"]

        route_url = f"https://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}"

        params = {
            "overview": "full",
            "geometries": "geojson",
            "steps": "true"
        }

        route = requests.get(route_url, params=params, timeout=15).json()

        print("ROUTE:", route)

        if "routes" not in route or len(route["routes"]) == 0:
            return None

        steps = route["routes"][0]["legs"][0]["steps"]
        instructions = [simplify_instruction(step) for step in steps]

        return {
            "source": {
                "name": geo1[0].get("display_name", src),
                "lat": float(lat1),
                "lon": float(lon1)
            },
            "destination": {
                "name": geo2[0].get("display_name", dst),
                "lat": float(lat2),
                "lon": float(lon2)
            },
            "distance_km": round(route["routes"][0]["distance"] / 1000, 2),
            "duration_min": round(route["routes"][0]["duration"] / 60, 2),
            "geometry": route["routes"][0]["geometry"]["coordinates"],
            "instructions": instructions
        }

    except Exception as e:
        print("Route Error:", e)
        return None


def get_weather_data_by_coordinates(latitude, longitude):
    try:
        response = requests.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"lat": latitude, "lon": longitude, "appid": API_KEY},
            timeout=10
        )
        result = _weather_result(response.json())
        if result:
            result["lat"] = latitude
            result["lon"] = longitude
        return result
    except Exception as e:
        print("Location Weather Error:", e)
        return None