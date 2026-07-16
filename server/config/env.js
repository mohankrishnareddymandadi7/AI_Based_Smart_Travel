// ============================================================
// server/config/env.js
// Loads and validates all required environment variables
// Throws early if critical variables are missing
// ============================================================

const dotenv = require("dotenv");

// Load .env file
dotenv.config();

const requiredVars = [
  "MONGODB_URI",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET"
];

// Validate required variables at startup
requiredVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.error(`❌ Missing required environment variable: ${varName}`);
    process.exit(1);
  }
});

module.exports = {
  // Server
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT, 10) || 5000,
  SERVER_URL: process.env.SERVER_URL || "http://localhost:5000",

  // Database
  MONGODB_URI: process.env.MONGODB_URI,

  // JWT
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  // Client
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",

  // OpenWeatherMap
  WEATHER_API_KEY: process.env.WEATHER_API_KEY || "",
  OPENWEATHER_BASE_URL:
    process.env.OPENWEATHER_BASE_URL ||
    "https://api.openweathermap.org/data/2.5",

  // External APIs
  OSRM_BASE_URL:
    process.env.OSRM_BASE_URL || "https://router.project-osrm.org",
  NOMINATIM_BASE_URL:
    process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org",

  // AI Microservice
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:8000",

  // File Upload
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760,
  UPLOAD_PATH: process.env.UPLOAD_PATH || "uploads/",

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS:
    parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || "info",

  // CORS
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
    : ["http://localhost:3000"]
};
