// ============================================================
// server/validators/trafficValidators.js
// Express Validator rules for traffic prediction endpoint
// ============================================================

const { body, query } = require("express-validator");

const predictValidators = [
  body("lat")
    .notEmpty().withMessage("Latitude is required")
    .isFloat({ min: -90, max: 90 }).withMessage("Latitude must be between -90 and 90"),

  body("lng")
    .notEmpty().withMessage("Longitude is required")
    .isFloat({ min: -180, max: 180 }).withMessage("Longitude must be between -180 and 180"),

  body("locationName")
    .optional()
    .trim()
    .isString()
    .isLength({ max: 100 }).withMessage("Location name cannot exceed 100 characters")
];

module.exports = { predictValidators };
