// ============================================================
// server/routes/trafficRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const { predict, getLevels } = require("../controllers/trafficController");
const { protect } = require("../middlewares/authMiddleware");
const { predictValidators } = require("../validators/trafficValidators");

router.post("/predict", protect, predictValidators, predict);
router.get("/levels",   protect, getLevels);

module.exports = router;
