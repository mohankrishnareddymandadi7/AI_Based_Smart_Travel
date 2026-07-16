// ============================================================
// server/middlewares/adminMiddleware.js
// Role-Based Access Control (RBAC) — admin-only routes
// Must be used AFTER the protect middleware
// ============================================================

const { sendError } = require("../utils/apiResponse");

/**
 * Restrict route access to admin users only.
 * Requires protect middleware to run first (req.user must exist).
 *
 * Usage: router.get("/admin-route", protect, adminOnly, controller)
 */
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, "Authentication required.");
  }

  if (req.user.role !== "admin") {
    return sendError(
      res,
      403,
      "Access denied. This resource requires administrator privileges."
    );
  }

  next();
};

/**
 * Generic role-based access control.
 * Accepts multiple allowed roles.
 *
 * Usage: router.get("/route", protect, authorizeRoles("admin", "moderator"), controller)
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, "Authentication required.");
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Allowed roles: ${roles.join(", ")}.`
      );
    }

    next();
  };
};

module.exports = { adminOnly, authorizeRoles };
