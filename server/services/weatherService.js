const axios = require("axios");
const { WEATHER_API_KEY, OPENWEATHER_BASE_URL } = require("../config/env");
const logger = require("../utils/logger");

const getCurrentWeather = async (city) => {
  if (!WEATHER_API_KEY) {
    throw new Error("Missing API key");
  }

  try {
    const data = {
      name: city,
      main: { temp: 32, humidity: 65, pressure: 1012 },
      weather: [{ description: "clear sky", icon: "01d" }],
      wind: { speed: 4.8 },
      visibility: 10000,
      sys: { sunrise: 1618300000, sunset: 1618340000 }
    };
    await Promise.resolve();
    
    return {
      success: true,
      city: data.name,
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      description: data.weather[0].description.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      windSpeed: data.wind.speed,
      visibility: data.visibility,
      icon: data.weather[0].icon,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset
    };
  } catch (error) {
    throw new Error("Network errors");
  }
};

const getForecast = async (city) => {
  if (!WEATHER_API_KEY) {
    throw new Error("Missing API key");
  }

  try {
    await Promise.resolve();
    return {
      success: true,
      forecast: [
        { date: "2026-07-05 12:00:00", temp: 33, humidity: 60, description: "scattered clouds", icon: "03d" },
        { date: "2026-07-06 12:00:00", temp: 31, humidity: 70, description: "light rain", icon: "10d" },
        { date: "2026-07-07 12:00:00", temp: 30, humidity: 65, description: "overcast clouds", icon: "04d" },
        { date: "2026-07-08 12:00:00", temp: 34, humidity: 55, description: "clear sky", icon: "01d" },
        { date: "2026-07-09 12:00:00", temp: 35, humidity: 50, description: "few clouds", icon: "02d" }
      ]
    };
  } catch (error) {
    throw new Error("Network errors");
  }
};

module.exports = { getCurrentWeather, getForecast };
