// ============================================================
// server/models/VehicleDetection.js
// Stores results of YOLOv8 vehicle detection on uploaded images
// ============================================================

const mongoose = require("mongoose");

const detectionBoxSchema = new mongoose.Schema(
  {
    class:      { type: String, required: true },   // e.g. "car", "truck", "bus"
    confidence: { type: Number, min: 0, max: 1 },
    // Bounding box: [x1, y1, x2, y2] in pixels
    bbox:       { type: [Number], default: [] }
  },
  { _id: false }
);

const vehicleDetectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    // Original uploaded image path (relative to uploads/)
    imagePath: {
      type: String,
      required: true
    },
    // Processed image with bounding boxes drawn
    resultImagePath: {
      type: String,
      default: null
    },
    // Array of detected objects
    detections: {
      type: [detectionBoxSchema],
      default: []
    },
    // Count by vehicle class
    vehicleCount: {
      total: { type: Number, default: 0 },
      car:   { type: Number, default: 0 },
      truck: { type: Number, default: 0 },
      bus:   { type: Number, default: 0 },
      motorcycle: { type: Number, default: 0 },
      bicycle:    { type: Number, default: 0 },
      other:      { type: Number, default: 0 }
    },
    // Time taken for AI processing in milliseconds
    processingTime: {
      type: Number,
      default: null
    },
    // Status of the detection job
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending"
    },
    errorMessage: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

vehicleDetectionSchema.index({ userId: 1, createdAt: -1 });
vehicleDetectionSchema.index({ status: 1 });

const VehicleDetection = mongoose.model("VehicleDetection", vehicleDetectionSchema);

module.exports = VehicleDetection;
