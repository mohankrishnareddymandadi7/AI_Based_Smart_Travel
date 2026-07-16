// ============================================================
// server/models/WeatherLog.js
// Logs weather data fetches for analytics and caching
// ============================================================

const mongoose = require("mongoose");

const weatherLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    location: {
      lat:  { type: Number, required: true },
      lng:  { type: Number, required: true },
      city: { type: String, trim: true, default: null },
      country: { type: String, trim: true, default: null }
    },
    // Current weather
    temperature:    { type: Number, default: null },    // Celsius
    feelsLike:      { type: Number, default: null },
    humidity:       { type: Number, min: 0, max: 100, default: null },
    windSpeed:      { type: Number, min: 0, default: null },     // m/s
    windDirection:  { type: Number, min: 0, max: 360, default: null },
    visibility:     { type: Number, default: null },   // meters
    pressure:       { type: Number, default: null },   // hPa
    description:    { type: String, default: null },
    weatherMain:    { type: String, default: null },   // e.g. "Rain"
    weatherCode:    { type: Number, default: null },   // OWM weather code
    icon:           { type: String, default: null },   // OWM icon code
    // Forecast data (up to 5 days)
    forecast: {
      type: [
        {
          date:        { type: Date },
          tempMin:     { type: Number },
          tempMax:     { type: Number },
          humidity:    { type: Number },
          description: { type: String },
          icon:        { type: String }
        }
      ],
      default: []
    },
    fetchedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

weatherLogSchema.index({ userId: 1, fetchedAt: -1 });
weatherLogSchema.index({ "location.city": 1 });

const WeatherLog = mongoose.model("WeatherLog", weatherLogSchema);

module.exports = WeatherLog;
