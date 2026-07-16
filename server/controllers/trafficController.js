// ============================================================
// server/controllers/trafficController.js
// Traffic prediction controller
// Calls AI microservice, saves result, returns prediction
// ============================================================

const { validationResult } = require("express-validator");
const { predictTraffic } = require("../services/aiService");
const { getCurrentWeather } = require("../services/weatherService");
const Prediction = require("../models/Prediction");
const { sendSuccess, sendError } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

// Traffic level label mapping
const TRAFFIC_LABELS = ["Free Flow", "Light", "Moderate", "Heavy", "Severe"];

/**
 * POST /api/traffic/predict
 * Build features from request, call AI service, save prediction.
 */
const predict = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { lat, lng, locationName } = req.body;
  const now = new Date();

  // Build time-based features
  const features = {
    hour:       now.getHours(),
    dayOfWeek:  now.getDay(),           // 0=Sun, 6=Sat
    month:      now.getMonth() + 1,
    isWeekend:  now.getDay() === 0 || now.getDay() === 6,
    lat:        parseFloat(lat),
    lng:        parseFloat(lng),
    temperature:  null,
    humidity:     null,
    windSpeed:    null
  };

  // Try to enrich features with live weather
  let weatherCondition = null;
  try {
    const weather = await getCurrentWeather(lat, lng);
    features.temperature  = weather.temperature;
    features.humidity     = weather.humidity;
    features.windSpeed    = weather.windSpeed;
    weatherCondition      = weather.weatherMain;
  } catch (weatherErr) {
    logger.warn(`Could not fetch weather for prediction: ${weatherErr.message}`);
  }

  // Call Python AI microservice
  const aiResult = await predictTraffic(features);

  const trafficLevel = aiResult.trafficLevel ?? 2;
  const confidence   = aiResult.confidence   ?? 0.5;
  const speed        = aiResult.speed        ?? null;

  // Persist prediction to MongoDB
  const prediction = await Prediction.create({
    userId:           req.user._id,
    location:         { lat: parseFloat(lat), lng: parseFloat(lng), name: locationName || "Unknown" },
    trafficLevel,
    trafficLabel:     TRAFFIC_LABELS[trafficLevel],
    confidence,
    speed,
    vehicleCount:     aiResult.vehicleCount ?? null,
    weatherCondition,
    inputFeatures:    features
  });

  logger.info(`Traffic prediction created for user ${req.user._id}: level=${trafficLevel}`);

  return sendSuccess(res, 201, "Traffic prediction generated successfully.", {
    prediction: {
      _id:             prediction._id,
      location:        prediction.location,
      trafficLevel:    prediction.trafficLevel,
      trafficLabel:    prediction.trafficLabel,
      confidence:      prediction.confidence,
      speed:           prediction.speed,
      weatherCondition: prediction.weatherCondition,
      createdAt:       prediction.createdAt
    }
  });
});

/**
 * GET /api/traffic/levels
 * Return traffic level enum definitions.
 */
const getLevels = asyncHandler(async (req, res) => {
  const levels = TRAFFIC_LABELS.map((label, index) => ({
    level: index,
    label,
    color: ["#22c55e", "#84cc16", "#eab308", "#f97316", "#ef4444"][index],
    description: [
      "Traffic is flowing freely with no congestion.",
      "Slight traffic with minor slowdowns.",
      "Moderate congestion; expect delays.",
      "Heavy traffic with significant delays.",
      "Severe congestion; consider alternate routes."
    ][index]
  }));

  return sendSuccess(res, 200, "Traffic levels retrieved.", levels);
});

module.exports = { predict, getLevels };
