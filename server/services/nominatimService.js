// ============================================================
// server/services/nominatimService.js
// OpenStreetMap Nominatim geocoding integration
// Forward geocoding: address → coordinates
// Reverse geocoding: coordinates → address
// ============================================================

const axios = require("axios");
const { NOMINATIM_BASE_URL } = require("../config/env");
const logger = require("../utils/logger");

// Nominatim usage policy requires a descriptive User-Agent
const NOMINATIM_HEADERS = {
  "User-Agent": "AI-Smart-Traffic-System/1.0 (contact@smarttraffic.com)"
};

/**
 * Forward geocode: Convert an address string to coordinates.
 * @param {string} address - Search query
 * @param {number} limit - Max results to return
 * @returns {Array} Array of geocoded results with lat/lng and display name
 */
const geocodeAddress = async (address, limit = 5) => {
  try {
    const response = await axios.get(`${NOMINATIM_BASE_URL}/search`, {
      params: {
        q:              address,
        format:         "json",
        limit,
        addressdetails: 1
      },
      headers: NOMINATIM_HEADERS,
      timeout: 8000
    });

    return response.data.map((item) => ({
      lat:         parseFloat(item.lat),
      lng:         parseFloat(item.lon),
      displayName: item.display_name,
      type:        item.type,
      importance:  item.importance,
      address: {
        road:       item.address?.road        || null,
        city:       item.address?.city        || item.address?.town || item.address?.village || null,
        state:      item.address?.state       || null,
        country:    item.address?.country     || null,
        postcode:   item.address?.postcode    || null
      }
    }));
  } catch (error) {
    logger.error(`Nominatim geocode error: ${error.message}`);
    throw new Error("Geocoding service unavailable. Please try again.");
  }
};

/**
 * Reverse geocode: Convert coordinates to a human-readable address.
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {object} Location details
 */
const reverseGeocode = async (lat, lng) => {
  try {
    const response = await axios.get(`${NOMINATIM_BASE_URL}/reverse`, {
      params: {
        lat,
        lon:    lng,
        format: "json",
        zoom:   14       // Street-level detail
      },
      headers: NOMINATIM_HEADERS,
      timeout: 8000
    });

    const data = response.data;

    return {
      lat:         parseFloat(data.lat),
      lng:         parseFloat(data.lon),
      displayName: data.display_name,
      address: {
        road:     data.address?.road      || null,
        city:     data.address?.city      || data.address?.town || data.address?.village || null,
        state:    data.address?.state     || null,
        country:  data.address?.country   || null,
        postcode: data.address?.postcode  || null
      }
    };
  } catch (error) {
    logger.error(`Nominatim reverse geocode error: ${error.message}`);
    throw new Error("Reverse geocoding service unavailable. Please try again.");
  }
};

module.exports = { geocodeAddress, reverseGeocode };
