// ============================================================
// server/controllers/historyController.js
// Prediction history controller — CRUD for user predictions
// ============================================================

const Prediction = require("../models/Prediction");
const { sendSuccess, sendError, sendPaginated } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/history
 * Get paginated prediction history for the current user.
 */
const getHistory = asyncHandler(async (req, res) => {
  const page  = Math.max(parseInt(req.query.page  || "1", 10), 1);
  const limit = Math.min(parseInt(req.query.limit || "10", 10), 50);
  const skip  = (page - 1) * limit;

  // Optional filter by traffic level
  const filter = { userId: req.user._id };
  if (req.query.trafficLevel !== undefined) {
    filter.trafficLevel = parseInt(req.query.trafficLevel, 10);
  }

  const [predictions, total] = await Promise.all([
    Prediction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-inputFeatures -__v"),
    Prediction.countDocuments(filter)
  ]);

  return sendPaginated(res, predictions, total, page, limit, "Prediction history retrieved.");
});

/**
 * GET /api/history/:id
 * Get a single prediction by ID (must belong to current user).
 */
const getPredictionById = asyncHandler(async (req, res) => {
  const prediction = await Prediction.findOne({
    _id:    req.params.id,
    userId: req.user._id
  });

  if (!prediction) {
    return sendError(res, 404, "Prediction not found.");
  }

  return sendSuccess(res, 200, "Prediction retrieved.", prediction);
});

/**
 * DELETE /api/history/:id
 * Delete a single prediction (must belong to current user).
 */
const deletePrediction = asyncHandler(async (req, res) => {
  const prediction = await Prediction.findOneAndDelete({
    _id:    req.params.id,
    userId: req.user._id
  });

  if (!prediction) {
    return sendError(res, 404, "Prediction not found or already deleted.");
  }

  return sendSuccess(res, 200, "Prediction deleted successfully.");
});

/**
 * DELETE /api/history
 * Clear all predictions for the current user.
 */
const clearHistory = asyncHandler(async (req, res) => {
  const result = await Prediction.deleteMany({ userId: req.user._id });

  return sendSuccess(res, 200, `Cleared ${result.deletedCount} predictions.`);
});

module.exports = { getHistory, getPredictionById, deletePrediction, clearHistory };
