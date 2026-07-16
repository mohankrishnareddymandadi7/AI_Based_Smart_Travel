// ============================================================
// server/services/osrmService.js
// OSRM (Open Source Routing Machine) route calculation
// Calculates fastest driving route between two coordinates
// ============================================================

const axios = require("axios");
const { OSRM_BASE_URL } = require("../config/env");
const logger = require("../utils/logger");

/**
 * Calculate the fastest driving route between two points.
 * @param {number} originLat
 * @param {number} originLng
 * @param {number} destLat
 * @param {number} destLng
 * @returns {object} Route with distance, duration, and waypoints
 */
const calculateRoute = async (originLat, originLng, destLat, destLng) => {
  // OSRM URL format: /route/v1/{profile}/{coordinates}
  const coordinates = `${originLng},${originLat};${destLng},${destLat}`;
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coordinates}`;

  try {
    const response = await axios.get(url, {
      params: {
        overview:    "full",       // Full route geometry
        geometries:  "geojson",    // GeoJSON format for Leaflet
        steps:       true,         // Include turn-by-turn steps
        annotations: false
      },
      timeout: 10000
    });

    if (response.data.code !== "Ok" || !response.data.routes?.length) {
      throw new Error("No route found between the specified locations.");
    }

    const route = response.data.routes[0];
    const leg = route.legs[0];

    // Extract coordinates from GeoJSON geometry for Leaflet polyline
    const waypoints = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

    return {
      distance:      route.distance,   // meters
      duration:      route.duration,   // seconds
      distanceKm:    (route.distance / 1000).toFixed(2),
      durationMin:   Math.ceil(route.duration / 60),
      waypoints,
      steps: leg.steps.map((step) => ({
        instruction: step.maneuver?.instruction || step.name,
        distance:    step.distance,
        duration:    step.duration,
        name:        step.name
      })),
      geometry: route.geometry  // Raw GeoJSON for storage
    };
  } catch (error) {
    logger.error(`OSRM route calculation error: ${error.message}`);
    if (error.message.includes("No route found")) throw error;
    throw new Error("Routing service unavailable. Please try again.");
  }
};

/**
 * Get travel time estimate only (lighter request than full route).
 * @param {number} originLat
 * @param {number} originLng
 * @param {number} destLat
 * @param {number} destLng
 * @returns {object} Distance and duration only
 */
const getETA = async (originLat, originLng, destLat, destLng) => {
  const coordinates = `${originLng},${originLat};${destLng},${destLat}`;
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coordinates}`;

  try {
    const response = await axios.get(url, {
      params: { overview: "false", steps: false },
      timeout: 8000
    });

    if (response.data.code !== "Ok" || !response.data.routes?.length) {
      throw new Error("No route found.");
    }

    const route = response.data.routes[0];
    return {
      distance:    route.distance,
      duration:    route.duration,
      distanceKm:  (route.distance / 1000).toFixed(2),
      durationMin: Math.ceil(route.duration / 60)
    };
  } catch (error) {
    logger.error(`OSRM ETA error: ${error.message}`);
    throw new Error("Routing service unavailable.");
  }
};

module.exports = { calculateRoute, getETA };
