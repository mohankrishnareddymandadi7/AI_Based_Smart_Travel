const { getCurrentWeather, getForecast } = require("../services/weatherService");

/**
 * GET /api/weather/current?city=
 */
const getCurrent = async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ success: false, message: "Invalid city" });
    }

    const weather = await getCurrentWeather(city);
    return res.status(200).json(weather);
  } catch (error) {
    let status = 500;
    if (error.message === "Invalid city") status = 404;
    else if (error.message === "Missing API key") status = 401;
    else if (error.message === "API timeout") status = 408;

    return res.status(status).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/weather/forecast?city=
 */
const getForecastData = async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ success: false, message: "Invalid city" });
    }

    const forecast = await getForecast(city);
    return res.status(200).json(forecast);
  } catch (error) {
    let status = 500;
    if (error.message === "Invalid city") status = 404;
    else if (error.message === "Missing API key") status = 401;
    else if (error.message === "API timeout") status = 408;

    return res.status(status).json({ success: false, message: error.message });
  }
};

module.exports = { getCurrent, getForecastData };
