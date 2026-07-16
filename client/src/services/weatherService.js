// client/src/services/weatherService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const weatherService = {
  getCurrent:  (lat, lng) => api.get(ENDPOINTS.WEATHER.CURRENT,  { params: { lat, lng } }),
  getForecast: (lat, lng) => api.get(ENDPOINTS.WEATHER.FORECAST, { params: { lat, lng } })
};
