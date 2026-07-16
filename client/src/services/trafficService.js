// client/src/services/trafficService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const trafficService = {
  predict:   (data) => api.post(ENDPOINTS.TRAFFIC.PREDICT, data),
  getLevels: ()     => api.get(ENDPOINTS.TRAFFIC.LEVELS)
};
