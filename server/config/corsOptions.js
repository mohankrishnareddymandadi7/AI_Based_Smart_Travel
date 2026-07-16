// ============================================================
// server/config/corsOptions.js
// CORS policy configuration
// Whitelists allowed origins based on environment
// ============================================================

const { ALLOWED_ORIGINS, NODE_ENV } = require("./env");

const corsOptions = {
  origin: (origin, callback) => {
    // Always allow: no origin (curl/Postman), localhost:3000, and any configured origins
    const alwaysAllowed = ["http://localhost:3000", "http://127.0.0.1:3000"];
    if (!origin || alwaysAllowed.includes(origin) || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS policy: origin '${origin}' is not allowed.`));
  },
  credentials: true,             // Allow cookies (refresh token via HttpOnly cookie)
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept"
  ],
  exposedHeaders: ["X-Total-Count"], // Expose pagination header to client
  optionsSuccessStatus: 200          // For legacy browser compatibility
};

module.exports = corsOptions;
