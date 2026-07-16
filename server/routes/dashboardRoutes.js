// ============================================================
// server/routes/dashboardRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const {
  getDashboardStats, getNotifications,
  markNotificationRead, markAllNotificationsRead
} = require("../controllers/dashboardController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/stats",                       protect, getDashboardStats);
router.get("/notifications",               protect, getNotifications);
router.put("/notifications/read-all",      protect, markAllNotificationsRead);
router.put("/notifications/:id/read",      protect, markNotificationRead);

module.exports = router;
