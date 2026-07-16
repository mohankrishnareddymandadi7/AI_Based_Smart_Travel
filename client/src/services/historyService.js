// client/src/services/historyService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const historyService = {
  getHistory:   (params) => api.get(ENDPOINTS.HISTORY.LIST, { params }),
  getById:      (id)     => api.get(ENDPOINTS.HISTORY.DETAIL(id)),
  delete:       (id)     => api.delete(ENDPOINTS.HISTORY.DETAIL(id)),
  clearAll:     ()       => api.delete(ENDPOINTS.HISTORY.LIST)
};
