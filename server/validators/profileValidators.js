// ============================================================
// server/validators/profileValidators.js
// Express Validator rules for profile update endpoints
// ============================================================

const { body } = require("express-validator");

const updateProfileValidators = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters")
    .matches(/^[a-zA-Z\s'-]+$/).withMessage("Name contains invalid characters"),

  body("preferences.theme")
    .optional()
    .isIn(["light", "dark", "system"]).withMessage("Theme must be light, dark, or system"),

  body("preferences.notifications")
    .optional()
    .isBoolean().withMessage("Notifications must be a boolean value"),

  body("preferences.defaultLocation.lat")
    .optional()
    .isFloat({ min: -90, max: 90 }).withMessage("Invalid latitude"),

  body("preferences.defaultLocation.lng")
    .optional()
    .isFloat({ min: -180, max: 180 }).withMessage("Invalid longitude")
];

const changePasswordValidators = [
  body("currentPassword")
    .notEmpty().withMessage("Current password is required"),

  body("newPassword")
    .notEmpty().withMessage("New password is required")
    .isLength({ min: 8 }).withMessage("New password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("Password must have uppercase, lowercase, and a number"),

  body("confirmPassword")
    .notEmpty().withMessage("Please confirm your new password")
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) throw new Error("Passwords do not match");
      return true;
    })
];

module.exports = { updateProfileValidators, changePasswordValidators };
