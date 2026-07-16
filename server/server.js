// ============================================================
// server/server.js  — SINGLE ENTRY POINT
// Loads env, connects DB, then starts the app from app.js
// ============================================================
require("dotenv").config();

const app       = require("./app");
const connectDB = require("./config/db");
const PORT      = process.env.PORT || 5000;

// ── Kill process gracefully on unhandled errors ──────────────
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err.message);
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason);
  process.exit(1);
});

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log("====================================");
    console.log(" Server running on http://localhost:" + PORT);
    console.log(" Health:  http://localhost:" + PORT + "/health");
    console.log(" API:     http://localhost:" + PORT + "/api");
    console.log("====================================");
  });

  // Graceful shutdown
  process.on("SIGINT",  () => { server.close(() => process.exit(0)); });
  process.on("SIGTERM", () => { server.close(() => process.exit(0)); });
};

startServer();
