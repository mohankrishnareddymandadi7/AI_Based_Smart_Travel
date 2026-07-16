// ============================================================
// server/utils/logger.js
// Winston logger — structured logging with file + console output
// ============================================================

const { createLogger, format, transports } = require("winston");
const path = require("path");
const { NODE_ENV, LOG_LEVEL } = require("../config/env");

const { combine, timestamp, printf, colorize, errors, json } = format;

// Custom log format for console output
const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  return stack
    ? `${timestamp} [${level}]: ${message}\n${stack}`
    : `${timestamp} [${level}]: ${message}`;
});

const logger = createLogger({
  level: LOG_LEVEL || "info",
  format: combine(
    errors({ stack: true }),   // Log stack traces for errors
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    json()                     // File logs in JSON format
  ),
  transports: [
    // Error-only log file
    new transports.File({
      filename: path.join(__dirname, "../logs/error.log"),
      level: "error",
      maxsize: 5242880,  // 5MB per file
      maxFiles: 5
    }),
    // Combined log file (all levels)
    new transports.File({
      filename: path.join(__dirname, "../logs/combined.log"),
      maxsize: 10485760, // 10MB per file
      maxFiles: 10
    })
  ],
  // Don't exit on uncaught exception — let the error middleware handle it
  exitOnError: false
});

// Add colorized console transport in non-production environments
if (NODE_ENV !== "production") {
  logger.add(
    new transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: "HH:mm:ss" }),
        consoleFormat
      )
    })
  );
}

module.exports = logger;
