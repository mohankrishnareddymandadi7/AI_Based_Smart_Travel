// ============================================================
// server/utils/asyncHandler.js
// Wraps async route handlers to eliminate try/catch boilerplate
// Passes errors to Express global error middleware automatically
// ============================================================

/**
 * Wraps an async Express route handler and forwards any
 * thrown errors to next() so the global error middleware handles them.
 *
 * Usage: router.get("/path", asyncHandler(async (req, res) => { ... }))
 *
 * @param {Function} fn - Async route handler function
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
