// ============================================================
// server/controllers/authController.js
// Authentication controller — register, login, refresh, logout
// ============================================================

const { validationResult } = require("express-validator");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../utils/tokenHelper");
const { sendSuccess, sendError } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { JWT_REFRESH_EXPIRES_IN } = require("../config/env");
const logger = require("../utils/logger");

// ── Helper: parse refresh token expiry to milliseconds ───────
const parseExpiry = (expiryStr) => {
  const unit = expiryStr.slice(-1);
  const value = parseInt(expiryStr.slice(0, -1), 10);
  if (unit === "d") return value * 24 * 60 * 60 * 1000;
  if (unit === "h") return value * 60 * 60 * 1000;
  if (unit === "m") return value * 60 * 1000;
  return 7 * 24 * 60 * 60 * 1000; // default 7 days
};

// ── Helper: issue tokens and save refresh token to DB ────────
const issueTokens = async (user, req) => {
  const payload = { id: user._id, role: user.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken({ id: user._id });

  // Save hashed refresh token to DB
  await RefreshToken.create({
    userId: user._id,
    tokenHash: RefreshToken.hashToken(refreshToken),
    expiresAt: new Date(Date.now() + parseExpiry(JWT_REFRESH_EXPIRES_IN)),
    userAgent: req.headers["user-agent"] || null,
    ipAddress: req.ip || null
  });

  return { accessToken, refreshToken };
};

/**
 * POST /api/auth/register
 * Register a new user account.
 */
const register = asyncHandler(async (req, res) => {
  // Check express-validator errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { name, email, password } = req.body;

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return sendError(res, 409, "An account with this email already exists.");
  }

  // Create user — password hashing done in pre-save hook
  const user = await User.create({ name, email, password });

  const { accessToken, refreshToken } = await issueTokens(user, req);

  logger.info(`New user registered: ${email}`);

  return sendSuccess(res, 201, "Account created successfully.", {
    user: user.toPublicJSON(),
    accessToken,
    refreshToken
  });
});

/**
 * POST /api/auth/login
 * Authenticate user and issue tokens.
 */
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { email, password } = req.body;

  // Fetch user with password (select: false on schema)
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return sendError(res, 401, "Invalid email or password.");
  }

  if (!user.isActive) {
    return sendError(res, 403, "Your account has been deactivated. Contact support.");
  }

  // Compare provided password with stored hash
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return sendError(res, 401, "Invalid email or password.");
  }

  // Update last login timestamp
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const { accessToken, refreshToken } = await issueTokens(user, req);

  logger.info(`User logged in: ${email}`);

  return sendSuccess(res, 200, "Logged in successfully.", {
    user: user.toPublicJSON(),
    accessToken,
    refreshToken
  });
});

/**
 * POST /api/auth/refresh
 * Exchange a valid refresh token for a new access token.
 * Implements refresh token rotation.
 */
const refresh = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, "Validation failed", errors.array());
  }

  const { refreshToken } = req.body;

  // Verify JWT signature and expiry
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return sendError(res, 401, "Invalid or expired refresh token. Please log in again.");
  }

  // Find stored token by hash
  const storedToken = await RefreshToken.findByRawToken(refreshToken);
  if (!storedToken) {
    return sendError(res, 401, "Refresh token not found or expired. Please log in again.");
  }

  // Fetch user
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    await RefreshToken.revokeAllForUser(decoded.id);
    return sendError(res, 401, "User account not found or deactivated.");
  }

  // Rotate: delete old token, issue new pair
  await storedToken.deleteOne();
  const { accessToken, refreshToken: newRefreshToken } = await issueTokens(user, req);

  return sendSuccess(res, 200, "Token refreshed successfully.", {
    accessToken,
    refreshToken: newRefreshToken
  });
});

/**
 * POST /api/auth/logout
 * Revoke the provided refresh token (single device logout).
 */
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    const stored = await RefreshToken.findByRawToken(refreshToken);
    if (stored) {
      await stored.deleteOne();
    }
  }

  logger.info(`User logged out: ${req.user?.email}`);

  return sendSuccess(res, 200, "Logged out successfully.");
});

/**
 * POST /api/auth/logout-all
 * Revoke ALL refresh tokens for the current user (all-device logout).
 */
const logoutAll = asyncHandler(async (req, res) => {
  await RefreshToken.revokeAllForUser(req.user._id);

  logger.info(`User logged out from all devices: ${req.user.email}`);

  return sendSuccess(res, 200, "Logged out from all devices successfully.");
});

/**
 * GET /api/auth/me
 * Return the currently authenticated user.
 */
const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, "User profile retrieved.", req.user.toPublicJSON());
});

module.exports = { register, login, refresh, logout, logoutAll, getMe };
