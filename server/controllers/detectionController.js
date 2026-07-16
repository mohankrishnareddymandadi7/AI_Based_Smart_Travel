// ============================================================
// server/controllers/detectionController.js
// Vehicle detection controller
// Handles image upload, AI inference, and result storage
// ============================================================

const path = require("path");
const fs = require("fs");
const { detectVehicles } = require("../services/aiService");
const VehicleDetection = require("../models/VehicleDetection");
const { sendSuccess, sendError, sendPaginated } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

/**
 * POST /api/detection/upload
 * Accept image, call AI detection service, store result.
 */
const uploadAndDetect = asyncHandler(async (req, res) => {
  if (!req.file) {
    return sendError(res, 400, "No image file provided. Please upload an image.");
  }

  // Create a DB record with "processing" status
  const detection = await VehicleDetection.create({
    userId:    req.user._id,
    imagePath: req.file.filename,
    status:    "processing"
  });

  const imagePath = path.join(__dirname, "..", "uploads", req.file.filename);
  const startTime = Date.now();

  try {
    // Call Python AI microservice
    const aiResult = await detectVehicles(imagePath);
    const processingTime = Date.now() - startTime;

    // Count vehicles by class
    const vehicleCount = { total: 0, car: 0, truck: 0, bus: 0, motorcycle: 0, bicycle: 0, other: 0 };
    const detections = aiResult.detections || [];

    detections.forEach((d) => {
      vehicleCount.total++;
      const cls = d.class?.toLowerCase();
      if (vehicleCount[cls] !== undefined) {
        vehicleCount[cls]++;
      } else {
        vehicleCount.other++;
      }
    });

    // Update detection record with results
    const updated = await VehicleDetection.findByIdAndUpdate(
      detection._id,
      {
        detections,
        vehicleCount,
        resultImagePath: aiResult.resultImagePath || null,
        processingTime,
        status: "completed"
      },
      { new: true }
    );

    logger.info(`Detection completed for user ${req.user._id}: ${vehicleCount.total} vehicles found.`);

    return sendSuccess(res, 201, "Vehicle detection completed successfully.", {
      detectionId:     updated._id,
      vehicleCount:    updated.vehicleCount,
      detections:      updated.detections,
      processingTime:  updated.processingTime,
      imagePath:       `/uploads/${updated.imagePath}`,
      resultImagePath: updated.resultImagePath
        ? `/uploads/${updated.resultImagePath}`
        : null,
      createdAt: updated.createdAt
    });
  } catch (aiError) {
    // Mark as failed and cleanup uploaded file
    await VehicleDetection.findByIdAndUpdate(detection._id, {
      status: "failed",
      errorMessage: aiError.message
    });

    // Remove the uploaded file to avoid orphaned files
    try {
      fs.unlinkSync(imagePath);
    } catch (unlinkErr) {
      logger.warn(`Could not delete failed upload: ${unlinkErr.message}`);
    }

    throw aiError; // Forwarded to global error handler
  }
});

/**
 * GET /api/detection/results
 * Get paginated detection history for the current user.
 */
const getResults = asyncHandler(async (req, res) => {
  const page  = Math.max(parseInt(req.query.page  || "1",  10), 1);
  const limit = Math.min(parseInt(req.query.limit || "10", 10), 50);
  const skip  = (page - 1) * limit;

  const [results, total] = await Promise.all([
    VehicleDetection.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-detections -__v"),
    VehicleDetection.countDocuments({ userId: req.user._id })
  ]);

  return sendPaginated(res, results, total, page, limit, "Detection history retrieved.");
});

/**
 * GET /api/detection/:id
 * Get a single detection result with full bounding box data.
 */
const getDetectionById = asyncHandler(async (req, res) => {
  const detection = await VehicleDetection.findOne({
    _id:    req.params.id,
    userId: req.user._id
  });

  if (!detection) {
    return sendError(res, 404, "Detection result not found.");
  }

  return sendSuccess(res, 200, "Detection retrieved.", detection);
});

module.exports = { uploadAndDetect, getResults, getDetectionById };
