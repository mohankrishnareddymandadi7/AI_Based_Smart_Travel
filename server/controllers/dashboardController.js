// ============================================================
// server/controllers/dashboardController.js
// Dashboard stats controller — quick-load summary for the user
// ============================================================

const Prediction = require("../models/Prediction");
const VehicleDetection = require("../models/VehicleDetection");
const Route = require("../models/Route");
const Notification = require("../models/Notification");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/dashboard/stats
 * Returns aggregated stats for the user's dashboard home page.
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Run all DB queries in parallel
  const [
    totalPredictions,
    weekPredictions,
    totalDetections,
    totalRoutes,
    unreadNotifications,
    recentPredictions,
    latestDetection
  ] = await Promise.all([
    Prediction.countDocuments({ userId }),
    Prediction.countDocuments({ userId, createdAt: { $gte: sevenDaysAgo } }),
    VehicleDetection.countDocuments({ userId }),
    Route.countDocuments({ userId }),
    Notification.countDocuments({ userId, isRead: false }),
    Prediction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("location trafficLevel trafficLabel confidence createdAt"),
    VehicleDetection.findOne({ userId, status: "completed" })
      .sort({ createdAt: -1 })
      .select("vehicleCount createdAt")
  ]);

  return sendSuccess(res, 200, "Dashboard stats retrieved.", {
    stats: {
      totalPredictions,
      weekPredictions,
      totalDetections,
      totalRoutes,
      unreadNotifications
    },
    recentPredictions,
    latestDetection
  });
});

/**
 * GET /api/dashboard/notifications
 * Get unread notifications for the current user.
 */
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    userId: req.user._id,
    isRead: false
  })
    .sort({ createdAt: -1 })
    .limit(20);

  return sendSuccess(res, 200, "Notifications retrieved.", notifications);
});

/**
 * PUT /api/dashboard/notifications/:id/read
 * Mark a single notification as read.
 */
const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true }
  );

  return sendSuccess(res, 200, "Notification marked as read.");
});

/**
 * PUT /api/dashboard/notifications/read-all
 * Mark all notifications as read for the current user.
 */
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });

  return sendSuccess(res, 200, "All notifications marked as read.");
});

module.exports = {
  getDashboardStats,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
};
