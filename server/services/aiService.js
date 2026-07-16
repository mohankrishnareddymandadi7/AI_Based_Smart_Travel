// ============================================================
// server/services/aiService.js
// Proxy service to communicate with the Python AI Microservice
// Handles traffic prediction and vehicle detection requests
// ============================================================

const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");
const { AI_SERVICE_URL } = require("../config/env");
const logger = require("../utils/logger");

const aiClient = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: 30000  // AI inference can take longer
});

/**
 * Send feature data to the Python AI service for traffic prediction.
 * @param {object} features - Normalized feature object
 * @returns {object} Prediction result with level, confidence, speed
 */
const predictTraffic = async (features) => {
  try {
    const response = await aiClient.post("/predict", { features });
    return response.data;
  } catch (error) {
    logger.error(`AI service predict error: ${error.message}`);
    if (error.code === "ECONNREFUSED") {
      throw new Error("AI prediction service is currently unavailable.");
    }
    throw new Error("Traffic prediction failed. Please try again.");
  }
};

/**
 * Send an uploaded image to the Python AI service for vehicle detection.
 * @param {string} imagePath - Absolute path to the uploaded image file
 * @returns {object} Detection result with bounding boxes and counts
 */
const detectVehicles = async (imagePath) => {
  try {
    const formData = new FormData();
    formData.append("image", fs.createReadStream(imagePath));

    const response = await aiClient.post("/detect", formData, {
      headers: {
        ...formData.getHeaders()
      },
      timeout: 60000  // Object detection is computationally intensive
    });

    return response.data;
  } catch (error) {
    logger.error(`AI service detect error: ${error.message}`);
    if (error.code === "ECONNREFUSED") {
      throw new Error("AI detection service is currently unavailable.");
    }
    throw new Error("Vehicle detection failed. Please try again.");
  }
};

/**
 * Check health/readiness of the AI microservice.
 * @returns {boolean} true if AI service is up
 */
const checkAIHealth = async () => {
  try {
    const response = await aiClient.get("/health", { timeout: 5000 });
    return response.data?.status === "ok";
  } catch {
    return false;
  }
};

module.exports = { predictTraffic, detectVehicles, checkAIHealth };
