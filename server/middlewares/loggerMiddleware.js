// ============================================================
// server/middlewares/loggerMiddleware.js
// Morgan HTTP request logger integrated with Winston
// ============================================================

const morgan = require("morgan");
const logger = require("../utils/logger");
const { NODE_ENV } = require("../config/env");

// Create a stream object that pipes morgan output to Winston
const stream = {
  write: (message) => {
    // Remove trailing newline from morgan's output
    logger.http(message.trim());
  }
};

// Use "dev" format in development, "combined" (Apache format) in production
const morganFormat = NODE_ENV === "production" ? "combined" : "dev";

// Skip health-check routes from logging to reduce noise
const skip = (req) => {
  return req.url === "/health" || req.url === "/api/health";
};

const loggerMiddleware = morgan(morganFormat, { stream, skip });

module.exports = loggerMiddleware;
