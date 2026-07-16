// client/src/services/adminService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const adminService = {
  getUsers:    (params)      => api.get(ENDPOINTS.ADMIN.USERS, { params }),
  getUserById: (id)          => api.get(ENDPOINTS.ADMIN.USER(id)),
  updateUser:  (id, data)    => api.put(ENDPOINTS.ADMIN.USER(id), data),
  deleteUser:  (id)          => api.delete(ENDPOINTS.ADMIN.USER(id)),
  getStats:    ()            => api.get(ENDPOINTS.ADMIN.STATS),
  getLogs:     (params)      => api.get(ENDPOINTS.ADMIN.LOGS, { params })
};
