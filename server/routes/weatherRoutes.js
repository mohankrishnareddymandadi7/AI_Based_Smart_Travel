const express = require("express");
const router = express.Router();
const { getCurrent, getForecastData } = require("../controllers/weatherController");

// The user requested public access to these endpoints.
router.get("/current", getCurrent);
router.get("/forecast", getForecastData);

module.exports = router;
