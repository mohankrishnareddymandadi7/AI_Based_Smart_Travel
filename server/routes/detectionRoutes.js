// ============================================================
// server/routes/detectionRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const { uploadAndDetect, getResults, getDetectionById } = require("../controllers/detectionController");
const { protect } = require("../middlewares/authMiddleware");
const { handleUpload } = require("../middlewares/uploadMiddleware");
const { uploadLimiter } = require("../middlewares/rateLimiter");

router.post("/upload",    protect, uploadLimiter, handleUpload, uploadAndDetect);
router.get("/results",    protect, getResults);
router.get("/:id",        protect, getDetectionById);

module.exports = router;
