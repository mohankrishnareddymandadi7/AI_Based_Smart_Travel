// ============================================================
// server/middlewares/errorMiddleware.js
// Global Express error handler — must be registered LAST
// Handles operational errors, Mongoose errors, JWT errors
// ============================================================

const logger = require("../utils/logger");
const { NODE_ENV } = require("../config/env");

/**
 * Global error handling middleware.
 * Catches all errors forwarded via next(err).
 * Returns a consistent JSON error response.
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // ── Mongoose Validation Error ────────────────────────────
  if (err.name === "ValidationError") {
    statusCode = 422;
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    message = "Validation failed";
    logger.warn(`Validation error: ${JSON.stringify(errors)}`);
    return res.status(statusCode).json({
      success: false,
      message,
      errors
    });
  }

  // ── Mongoose Duplicate Key Error ─────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
    logger.warn(`Duplicate key error: ${field} = ${err.keyValue[field]}`);
    return res.status(statusCode).json({ success: false, message });
  }

  // ── Mongoose CastError (invalid ObjectId) ────────────────
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for field '${err.path}'.`;
    logger.warn(`CastError: ${err.message}`);
    return res.status(statusCode).json({ success: false, message });
  }

  // ── JWT Errors ───────────────────────────────────────────
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired. Please log in again.";
  }

  // ── Multer Errors ────────────────────────────────────────
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 413;
    message = "File size too large. Maximum allowed is 10MB.";
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    statusCode = 400;
    message = "Unexpected file field in upload.";
  }

  // ── CORS Errors ──────────────────────────────────────────
  if (err.message && err.message.includes("CORS policy")) {
    statusCode = 403;
    message = err.message;
  }

  // Log server-side errors (5xx)
  if (statusCode >= 500) {
    logger.error(`[${req.method}] ${req.path} → ${statusCode}: ${message}`, {
      stack: err.stack,
      body: req.body,
      params: req.params
    });
  } else {
    logger.warn(`[${req.method}] ${req.path} → ${statusCode}: ${message}`);
  }

  const response = {
    success: false,
    message
  };

  // Include stack trace only in development
  if (NODE_ENV === "development" && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler — for unregistered routes.
 */
const notFoundMiddleware = (req, res) => {
  logger.warn(`404 Not Found: [${req.method}] ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: `Route '${req.originalUrl}' not found on this server.`
  });
};

module.exports = { errorMiddleware, notFoundMiddleware };
