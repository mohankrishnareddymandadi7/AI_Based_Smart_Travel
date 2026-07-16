// client/src/services/analyticsService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const analyticsService = {
  getSummary:      ()       => api.get(ENDPOINTS.ANALYTICS.SUMMARY),
  getTrafficTrends:(params) => api.get(ENDPOINTS.ANALYTICS.TRAFFIC_TRENDS, { params }),
  getVehicleStats: ()       => api.get(ENDPOINTS.ANALYTICS.VEHICLE_STATS),
  getHourly:       ()       => api.get(ENDPOINTS.ANALYTICS.HOURLY)
};
