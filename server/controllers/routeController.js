// ============================================================
// server/controllers/routeController.js
// Route calculation and geocoding controller
// ============================================================

const { query } = require("express-validator");
const { validationResult } = require("express-validator");
const { calculateRoute } = require("../services/osrmService");
const { geocodeAddress, reverseGeocode } = require("../services/nominatimService");
const Route = require("../models/Route");
const { sendSuccess, sendError } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/routes/calculate
 * Calculate route between two lat/lng pairs and save it.
 */
const calculate = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { originLat, originLng, destLat, destLng, originName, destName } = req.query;

  const routeData = await calculateRoute(
    parseFloat(originLat), parseFloat(originLng),
    parseFloat(destLat),   parseFloat(destLng)
  );

  // Persist to DB
  const savedRoute = await Route.create({
    userId:      req.user._id,
    origin:      { lat: parseFloat(originLat), lng: parseFloat(originLng), name: originName || null },
    destination: { lat: parseFloat(destLat),   lng: parseFloat(destLng),   name: destName   || null },
    distance:    routeData.distance,
    duration:    routeData.duration,
    waypoints:   routeData.waypoints,
    osrmData:    routeData.geometry
  });

  return sendSuccess(res, 200, "Route calculated successfully.", {
    routeId:     savedRoute._id,
    distance:    routeData.distanceKm,
    duration:    routeData.durationMin,
    waypoints:   routeData.waypoints,
    steps:       routeData.steps
  });
});

/**
 * GET /api/routes/geocode?q=address
 * Forward geocode a search query.
 */
const geocode = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { q } = req.query;
  const results = await geocodeAddress(q);

  return sendSuccess(res, 200, "Geocoding results.", results);
});

/**
 * GET /api/routes/reverse?lat=&lng=
 * Reverse geocode a coordinate pair.
 */
const reverse = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return sendError(res, 400, "lat and lng query parameters are required.");
  }

  const result = await reverseGeocode(parseFloat(lat), parseFloat(lng));

  return sendSuccess(res, 200, "Reverse geocoding result.", result);
});

/**
 * GET /api/routes/saved
 * Get current user's saved routes.
 */
const getSavedRoutes = asyncHandler(async (req, res) => {
  const routes = await Route.find({ userId: req.user._id, isSaved: true })
    .sort({ createdAt: -1 })
    .limit(20);

  return sendSuccess(res, 200, "Saved routes retrieved.", routes);
});

// Inline validators
const calculateValidators = [
  query("originLat").notEmpty().isFloat({ min: -90,  max: 90  }).withMessage("Invalid origin latitude"),
  query("originLng").notEmpty().isFloat({ min: -180, max: 180 }).withMessage("Invalid origin longitude"),
  query("destLat")  .notEmpty().isFloat({ min: -90,  max: 90  }).withMessage("Invalid destination latitude"),
  query("destLng")  .notEmpty().isFloat({ min: -180, max: 180 }).withMessage("Invalid destination longitude")
];

const geocodeValidators = [
  query("q").notEmpty().withMessage("Search query is required").isLength({ min: 2 })
];

module.exports = { calculate, geocode, reverse, getSavedRoutes, calculateValidators, geocodeValidators };
