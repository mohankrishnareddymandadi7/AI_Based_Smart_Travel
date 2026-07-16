// ============================================================
// server/models/Notification.js
// In-app notification system for users
// ============================================================

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    type: {
      type: String,
      enum: ["info", "warning", "alert", "success"],
      default: "info"
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    // Optional link to associated resource
    link: {
      type: String,
      default: null
    },
    // Optional metadata (e.g., predictionId, detectionId)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

// Auto-delete notifications older than 30 days
notificationSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60 }
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;
