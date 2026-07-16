// ============================================================
// server/models/Route.js
// Stores calculated routes between origin and destination
// ============================================================

const mongoose = require("mongoose");

const coordinateSchema = new mongoose.Schema(
  {
    lat:  { type: Number, required: true },
    lng:  { type: Number, required: true },
    name: { type: String, trim: true, default: null }
  },
  { _id: false }
);

const routeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    origin:      { type: coordinateSchema, required: true },
    destination: { type: coordinateSchema, required: true },
    // Distance in meters
    distance: {
      type: Number,
      min: 0,
      default: null
    },
    // Duration in seconds
    duration: {
      type: Number,
      min: 0,
      default: null
    },
    // Array of [lng, lat] coordinate pairs from OSRM
    waypoints: {
      type: [[Number]],
      default: []
    },
    // Raw OSRM response geometry (encoded polyline or GeoJSON)
    osrmData: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    // Saved/favourite flag
    isSaved: {
      type: Boolean,
      default: false
    },
    name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null   // User can name saved routes
    }
  },
  {
    timestamps: true
  }
);

routeSchema.index({ userId: 1, createdAt: -1 });
routeSchema.index({ userId: 1, isSaved: 1 });

const Route = mongoose.model("Route", routeSchema);

module.exports = Route;
