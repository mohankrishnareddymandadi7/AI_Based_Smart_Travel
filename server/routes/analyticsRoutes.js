// ============================================================
// server/routes/analyticsRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const {
  getSummary, getTrafficTrends, getVehicleStats, getHourlyBreakdown
} = require("../controllers/analyticsController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/summary",         protect, getSummary);
router.get("/traffic-trends",  protect, getTrafficTrends);
router.get("/vehicle-stats",   protect, getVehicleStats);
router.get("/hourly",          protect, getHourlyBreakdown);

module.exports = router;
