// ============================================================
// server/models/Prediction.js
// Stores traffic congestion predictions made by users
// ============================================================

const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
      name: { type: String, trim: true, default: "Unknown Location" }
    },
    // 0=Free Flow, 1=Light, 2=Moderate, 3=Heavy, 4=Severe
    trafficLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 4,
      enum: [0, 1, 2, 3, 4]
    },
    trafficLabel: {
      type: String,
      enum: ["Free Flow", "Light", "Moderate", "Heavy", "Severe"],
      required: true
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      required: true
    },
    // Predicted average speed in km/h
    speed: {
      type: Number,
      min: 0,
      default: null
    },
    vehicleCount: {
      type: Number,
      min: 0,
      default: null
    },
    weatherCondition: {
      type: String,
      default: null
    },
    // Input features used for this prediction
    inputFeatures: {
      hour: { type: Number, min: 0, max: 23 },
      dayOfWeek: { type: Number, min: 0, max: 6 },
      month: { type: Number, min: 1, max: 12 },
      isWeekend: { type: Boolean },
      temperature: { type: Number, default: null },
      humidity: { type: Number, default: null },
      windSpeed: { type: Number, default: null }
    },
    // Optional route context
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
      default: null
    }
  },
  {
    timestamps: true
  }
);

predictionSchema.index({ userId: 1, createdAt: -1 });
predictionSchema.index({ trafficLevel: 1 });
predictionSchema.index({ createdAt: -1 });

const Prediction = mongoose.model("Prediction", predictionSchema);

module.exports = Prediction;
