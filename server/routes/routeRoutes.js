// ============================================================
// server/routes/routeRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const {
  calculate, geocode, reverse, getSavedRoutes,
  calculateValidators, geocodeValidators
} = require("../controllers/routeController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/calculate",  protect, calculateValidators, calculate);
router.get("/geocode",    protect, geocodeValidators,   geocode);
router.get("/reverse",    protect, reverse);
router.get("/saved",      protect, getSavedRoutes);

module.exports = router;
