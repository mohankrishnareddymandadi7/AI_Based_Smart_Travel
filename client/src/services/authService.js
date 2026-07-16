// client/src/services/authService.js
import api from "./api";
import { ENDPOINTS } from "../constants/apiEndpoints";

export const authService = {
  register: (data)         => api.post(ENDPOINTS.AUTH.REGISTER, data),
  login:    (data)         => api.post(ENDPOINTS.AUTH.LOGIN, data),
  refresh:  (refreshToken) => api.post(ENDPOINTS.AUTH.REFRESH, { refreshToken }),
  logout:   (refreshToken) => api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken }),
  logoutAll: ()            => api.post(ENDPOINTS.AUTH.LOGOUT_ALL),
  getMe:    ()             => api.get(ENDPOINTS.AUTH.ME)
};
