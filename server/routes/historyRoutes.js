// ============================================================
// server/routes/historyRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const {
  getHistory, getPredictionById, deletePrediction, clearHistory
} = require("../controllers/historyController");
const { protect } = require("../middlewares/authMiddleware");

router.get("/",        protect, getHistory);
router.get("/:id",     protect, getPredictionById);
router.delete("/",     protect, clearHistory);
router.delete("/:id",  protect, deletePrediction);

module.exports = router;
