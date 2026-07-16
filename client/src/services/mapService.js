// client/src/services/mapService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const mapService = {
  calculateRoute: (params) => api.get(ENDPOINTS.ROUTES.CALCULATE, { params }),
  geocode:        (q)      => api.get(ENDPOINTS.ROUTES.GEOCODE, { params: { q } }),
  reverseGeocode: (lat, lng) => api.get(ENDPOINTS.ROUTES.REVERSE, { params: { lat, lng } }),
  getSavedRoutes: ()       => api.get(ENDPOINTS.ROUTES.SAVED)
};
