// ============================================================
// server/app.js
// Express application configuration and middleware registration
// Separated from server.js for testability
// ============================================================

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");

const corsOptions = require("./config/corsOptions");
const loggerMiddleware = require("./middlewares/loggerMiddleware");
const { generalLimiter } = require("./middlewares/rateLimiter");
const { errorMiddleware, notFoundMiddleware } = require("./middlewares/errorMiddleware");

// ── Route Imports ────────────────────────────────────────────
const authRoutes       = require("./routes/authRoutes");
const trafficRoutes    = require("./routes/trafficRoutes");
const weatherRoutes    = require("./routes/weatherRoutes");
const routeRoutes      = require("./routes/routeRoutes");
const historyRoutes    = require("./routes/historyRoutes");
const detectionRoutes  = require("./routes/detectionRoutes");
const analyticsRoutes  = require("./routes/analyticsRoutes");
const dashboardRoutes  = require("./routes/dashboardRoutes");
const profileRoutes    = require("./routes/profileRoutes");
const adminRoutes      = require("./routes/adminRoutes");

const app = express();

// ── Security Headers ─────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // Allow serving uploads cross-origin
  })
);

// ── CORS ─────────────────────────────────────────────────────
app.use(cors(corsOptions));

// ── HTTP Request Logger ───────────────────────────────────────
app.use(loggerMiddleware);

// ── Body Parsers ─────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Rate Limiting (global) ────────────────────────────────────
app.use("/api", generalLimiter);

// ── Static File Serving (uploaded images) ────────────────────
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    maxAge: "7d",
    etag: true
  })
);

// ── Health Check ─────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Smart Traffic Server is running.",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",       authRoutes);
app.use("/api/traffic",    trafficRoutes);
app.use("/api/weather",    weatherRoutes);
app.use("/api/routes",     routeRoutes);
app.use("/api/history",    historyRoutes);
app.use("/api/detection",  detectionRoutes);
app.use("/api/analytics",  analyticsRoutes);
app.use("/api/dashboard",  dashboardRoutes);
app.use("/api/profile",    profileRoutes);
app.use("/api/admin",      adminRoutes);

// ── 404 Handler (must come after all routes) ──────────────────
app.use(notFoundMiddleware);

// ── Global Error Handler (must be LAST middleware) ────────────
app.use(errorMiddleware);

module.exports = app;
