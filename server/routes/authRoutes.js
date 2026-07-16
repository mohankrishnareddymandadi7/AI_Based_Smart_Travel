// ============================================================
// server/routes/authRoutes.js
// Authentication API routes
// ============================================================

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  getMe
} = require("../controllers/authController");

const { protect } = require("../middlewares/authMiddleware");
const { authLimiter } = require("../middlewares/rateLimiter");

const {
  registerValidators,
  loginValidators,
  refreshValidators
} = require("../validators/authValidators");

// Public routes — stricter rate limiting
router.post("/register", authLimiter, registerValidators, register);
router.post("/login",    authLimiter, loginValidators, login);
router.post("/refresh",  refreshValidators, refresh);

// Private routes — require valid access token
router.post("/logout",     protect, logout);
router.post("/logout-all", protect, logoutAll);
router.get("/me",          protect, getMe);

module.exports = router;
