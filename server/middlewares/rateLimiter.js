// ============================================================
// server/middlewares/rateLimiter.js
// Express rate limiting — protects against brute force & DDoS
// ============================================================

const rateLimit = require("express-rate-limit");
const { sendError } = require("../utils/apiResponse");
const { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX } = require("../config/env");

/**
 * General rate limiter — applied to all API routes.
 * Default: 100 requests per 15 minutes per IP.
 */
const generalLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
  standardHeaders: true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,
  message: null,           // Use custom handler instead
  handler: (req, res) => {
    return sendError(
      res,
      429,
      `Too many requests. Please try again after ${Math.ceil(RATE_LIMIT_WINDOW_MS / 60000)} minutes.`
    );
  }
});

/**
 * Strict auth limiter — applied to login and register routes.
 * Prevents brute force: 10 requests per 15 minutes per IP.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: null,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      "Too many authentication attempts. Please try again after 15 minutes."
    );
  }
});

/**
 * Upload limiter — applied to file upload routes.
 * 20 uploads per 15 minutes per IP.
 */
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: null,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      "Too many upload requests. Please try again after 15 minutes."
    );
  }
});

module.exports = { generalLimiter, authLimiter, uploadLimiter };
