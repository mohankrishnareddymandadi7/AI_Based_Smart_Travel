// ============================================================
// server/controllers/adminController.js
// Admin-only controller — user management and system oversight
// ============================================================

const User = require("../models/User");
const Prediction = require("../models/Prediction");
const VehicleDetection = require("../models/VehicleDetection");
const Route = require("../models/Route");
const Analytics = require("../models/Analytics");
const { sendSuccess, sendError, sendPaginated } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");
const fs = require("fs");
const path = require("path");

/**
 * GET /api/admin/users
 * List all users with pagination and optional search.
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const page   = Math.max(parseInt(req.query.page  || "1",  10), 1);
  const limit  = Math.min(parseInt(req.query.limit || "20", 10), 100);
  const skip   = (page - 1) * limit;
  const search = req.query.search || "";

  const filter = search
    ? { $or: [
        { name:  { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ]}
    : {};

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-password"),
    User.countDocuments(filter)
  ]);

  return sendPaginated(res, users, total, page, limit, "Users retrieved.");
});

/**
 * GET /api/admin/users/:id
 * Get a single user with their stats.
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    return sendError(res, 404, "User not found.");
  }

  const [predictions, detections] = await Promise.all([
    Prediction.countDocuments({ userId: user._id }),
    VehicleDetection.countDocuments({ userId: user._id })
  ]);

  return sendSuccess(res, 200, "User retrieved.", {
    user,
    stats: { predictions, detections }
  });
});

/**
 * PUT /api/admin/users/:id
 * Update a user's role or active status.
 */
const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;

  // Prevent admin from deactivating themselves
  if (req.params.id === req.user._id.toString()) {
    return sendError(res, 400, "You cannot modify your own admin account through this endpoint.");
  }

  const updates = {};
  if (role     !== undefined) updates.role     = role;
  if (isActive !== undefined) updates.isActive = isActive;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) {
    return sendError(res, 404, "User not found.");
  }

  logger.info(`Admin ${req.user.email} updated user ${user.email}: ${JSON.stringify(updates)}`);

  return sendSuccess(res, 200, "User updated successfully.", user);
});

/**
 * DELETE /api/admin/users/:id
 * Permanently delete a user and all their data.
 */
const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return sendError(res, 400, "You cannot delete your own admin account.");
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return sendError(res, 404, "User not found.");
  }

  // Delete all user data in parallel
  await Promise.all([
    Prediction.deleteMany({ userId: user._id }),
    VehicleDetection.deleteMany({ userId: user._id }),
    Route.deleteMany({ userId: user._id }),
    user.deleteOne()
  ]);

  logger.warn(`Admin ${req.user.email} deleted user: ${user.email}`);

  return sendSuccess(res, 200, `User '${user.name}' and all associated data deleted.`);
});

/**
 * GET /api/admin/stats
 * System-wide statistics for the admin dashboard.
 */
const getSystemStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    adminUsers,
    totalPredictions,
    totalDetections,
    totalRoutes,
    recentAnalytics
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: "admin" }),
    Prediction.countDocuments(),
    VehicleDetection.countDocuments(),
    Route.countDocuments(),
    Analytics.find().sort({ date: -1 }).limit(7)
  ]);

  return sendSuccess(res, 200, "System stats retrieved.", {
    users:       { total: totalUsers, active: activeUsers, admins: adminUsers },
    predictions: totalPredictions,
    detections:  totalDetections,
    routes:      totalRoutes,
    recentAnalytics
  });
});

/**
 * GET /api/admin/logs
 * Read last N lines from the combined Winston log file.
 */
const getLogs = asyncHandler(async (req, res) => {
  const lines  = Math.min(parseInt(req.query.lines || "100", 10), 500);
  const logPath = path.join(__dirname, "..", "logs", "combined.log");

  if (!fs.existsSync(logPath)) {
    return sendSuccess(res, 200, "No log file found yet.", { logs: [] });
  }

  const content   = fs.readFileSync(logPath, "utf8");
  const allLines  = content.trim().split("\n");
  const lastLines = allLines.slice(-lines);

  const parsedLogs = lastLines.map((line) => {
    try {
      return JSON.parse(line);
    } catch {
      return { message: line };
    }
  });

  return sendSuccess(res, 200, "Logs retrieved.", { logs: parsedLogs.reverse() });
});

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getSystemStats, getLogs };
