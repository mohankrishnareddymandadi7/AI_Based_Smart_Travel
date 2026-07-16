// ============================================================
// server/controllers/analyticsController.js
// Analytics data controller for charts and dashboards
// ============================================================

const Prediction = require("../models/Prediction");
const VehicleDetection = require("../models/VehicleDetection");
const Analytics = require("../models/Analytics");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/analytics/summary
 * High-level summary stats for the authenticated user.
 */
const getSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalPredictions, totalDetections, recentPredictions] = await Promise.all([
    Prediction.countDocuments({ userId }),
    VehicleDetection.countDocuments({ userId }),
    Prediction.find({ userId, createdAt: { $gte: thirtyDaysAgo } })
      .select("trafficLevel createdAt")
      .sort({ createdAt: -1 })
  ]);

  // Calculate average traffic level from recent predictions
  const avgTrafficLevel = recentPredictions.length
    ? (recentPredictions.reduce((sum, p) => sum + p.trafficLevel, 0) / recentPredictions.length).toFixed(2)
    : null;

  return sendSuccess(res, 200, "Analytics summary retrieved.", {
    totalPredictions,
    totalDetections,
    recentPredictionsCount: recentPredictions.length,
    avgTrafficLevel: avgTrafficLevel ? parseFloat(avgTrafficLevel) : null
  });
});

/**
 * GET /api/analytics/traffic-trends
 * Traffic level counts for the last N days (for line/bar charts).
 */
const getTrafficTrends = asyncHandler(async (req, res) => {
  const days = Math.min(parseInt(req.query.days || "7", 10), 30);
  const userId = req.user._id;
  const since  = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const aggregation = await Prediction.aggregate([
    { $match: { userId, createdAt: { $gte: since } } },
    {
      $group: {
        _id: {
          date:  { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          level: "$trafficLevel"
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.date": 1 } }
  ]);

  return sendSuccess(res, 200, "Traffic trends retrieved.", aggregation);
});

/**
 * GET /api/analytics/vehicle-stats
 * Total vehicle counts by class from detection results.
 */
const getVehicleStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const result = await VehicleDetection.aggregate([
    { $match: { userId, status: "completed" } },
    {
      $group: {
        _id:        null,
        totalCars:  { $sum: "$vehicleCount.car" },
        totalTrucks: { $sum: "$vehicleCount.truck" },
        totalBuses: { $sum: "$vehicleCount.bus" },
        totalMotorcycles: { $sum: "$vehicleCount.motorcycle" },
        totalBicycles: { $sum: "$vehicleCount.bicycle" },
        totalOther: { $sum: "$vehicleCount.other" },
        grandTotal: { $sum: "$vehicleCount.total" }
      }
    }
  ]);

  const stats = result[0] || {
    totalCars: 0, totalTrucks: 0, totalBuses: 0,
    totalMotorcycles: 0, totalBicycles: 0, totalOther: 0, grandTotal: 0
  };

  delete stats._id;

  return sendSuccess(res, 200, "Vehicle statistics retrieved.", stats);
});

/**
 * GET /api/analytics/hourly
 * Prediction counts broken down by hour of day.
 */
const getHourlyBreakdown = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const aggregation = await Prediction.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id:   { $hour: "$createdAt" },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id": 1 } }
  ]);

  // Fill in zeros for missing hours
  const hourly = Array(24).fill(0);
  aggregation.forEach((item) => {
    hourly[item._id] = item.count;
  });

  return sendSuccess(res, 200, "Hourly breakdown retrieved.", { hourly });
});

module.exports = { getSummary, getTrafficTrends, getVehicleStats, getHourlyBreakdown };
