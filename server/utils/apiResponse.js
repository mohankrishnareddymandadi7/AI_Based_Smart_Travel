// ============================================================
// server/utils/apiResponse.js
// Standardized API response format for all endpoints
// Ensures consistent JSON structure across the entire API
// ============================================================

/**
 * Send a success response.
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code (default 200)
 * @param {string} message - Human-readable success message
 * @param {any} data - Response payload
 * @param {object} meta - Optional metadata (pagination, etc.)
 */
const sendSuccess = (res, statusCode = 200, message = "Success", data = null, meta = null) => {
  const response = {
    success: true,
    message,
    data
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send an error response.
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code (default 500)
 * @param {string} message - Human-readable error message
 * @param {any} errors - Optional validation errors or error details
 */
const sendError = (res, statusCode = 500, message = "Internal Server Error", errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send a paginated list response.
 * @param {object} res - Express response object
 * @param {Array} data - Array of items for current page
 * @param {number} total - Total number of items across all pages
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 * @param {string} message - Human-readable message
 */
const sendPaginated = (res, data, total, page, limit, message = "Data retrieved successfully") => {
  const totalPages = Math.ceil(total / limit);

  // Set X-Total-Count header for client-side pagination
  res.setHeader("X-Total-Count", total);

  return res.status(200).json({
    success: true,
    message,
    data,
    meta: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  });
};

module.exports = { sendSuccess, sendError, sendPaginated };
