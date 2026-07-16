// ============================================================
// server/middlewares/authMiddleware.js
// JWT access token verification middleware
// Attaches decoded user payload to req.user
// ============================================================

const { verifyAccessToken } = require("../utils/tokenHelper");
const { sendError } = require("../utils/apiResponse");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Protect private routes by verifying the JWT access token.
 * Expects: Authorization: Bearer <token>
 * On success: populates req.user with full user document.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendError(res, 401, "Authentication required. Please log in.");
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return sendError(res, 401, "Authentication token is missing.");
  }

  // Verify and decode the access token
  const decoded = verifyAccessToken(token);

  // Fetch fresh user data — ensures deactivated accounts are rejected
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return sendError(res, 401, "User no longer exists.");
  }

  if (!user.isActive) {
    return sendError(res, 403, "Your account has been deactivated. Contact support.");
  }

  // Attach user to request object for downstream use
  req.user = user;
  next();
});

module.exports = { protect };
