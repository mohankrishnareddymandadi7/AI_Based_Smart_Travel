// client/src/services/detectionService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const detectionService = {
  upload: (formData) =>
    api.post(ENDPOINTS.DETECTION.UPLOAD, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  getResults: (params) => api.get(ENDPOINTS.DETECTION.RESULTS, { params }),
  getById:    (id)     => api.get(ENDPOINTS.DETECTION.DETAIL(id))
};
