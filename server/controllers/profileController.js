// ============================================================
// server/controllers/profileController.js
// User profile management controller
// ============================================================

const { validationResult } = require("express-validator");
const User = require("../models/User");
const { sendSuccess, sendError } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

/**
 * GET /api/profile
 * Return current user's profile.
 */
const getProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, "Profile retrieved.", req.user.toPublicJSON());
});

/**
 * PUT /api/profile
 * Update profile fields (name, avatar, preferences).
 */
const updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const allowedFields = ["name", "avatar", "preferences"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (Object.keys(updates).length === 0) {
    return sendError(res, 400, "No valid fields to update.");
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  logger.info(`Profile updated for user: ${req.user.email}`);

  return sendSuccess(res, 200, "Profile updated successfully.", updatedUser.toPublicJSON());
});

/**
 * PUT /api/profile/password
 * Change password — requires current password verification.
 */
const changePassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { currentPassword, newPassword } = req.body;

  // Fetch user WITH password (it's excluded by default)
  const user = await User.findById(req.user._id).select("+password");

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return sendError(res, 401, "Current password is incorrect.");
  }

  if (currentPassword === newPassword) {
    return sendError(res, 400, "New password must be different from the current password.");
  }

  user.password = newPassword;  // Pre-save hook will re-hash
  await user.save();

  logger.info(`Password changed for user: ${req.user.email}`);

  return sendSuccess(res, 200, "Password changed successfully. Please log in again.");
});

/**
 * PUT /api/profile/avatar
 * Upload/update user avatar image.
 */
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return sendError(res, 400, "No image file provided.");
  }

  const avatarUrl = `/uploads/${req.file.filename}`;

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarUrl },
    { new: true }
  );

  return sendSuccess(res, 200, "Avatar updated successfully.", {
    avatar: updatedUser.avatar
  });
});

module.exports = { getProfile, updateProfile, changePassword, updateAvatar };
