// ============================================================
// client/src/constants/apiEndpoints.js
// All backend API endpoint paths — single source of truth
// ============================================================

const BASE = "/api";

export const ENDPOINTS = {
  // Auth
  AUTH: {
    REGISTER:    `${BASE}/auth/register`,
    LOGIN:       `${BASE}/auth/login`,
    REFRESH:     `${BASE}/auth/refresh`,
    LOGOUT:      `${BASE}/auth/logout`,
    LOGOUT_ALL:  `${BASE}/auth/logout-all`,
    ME:          `${BASE}/auth/me`
  },
  // Traffic
  TRAFFIC: {
    PREDICT: `${BASE}/traffic/predict`,
    LEVELS:  `${BASE}/traffic/levels`
  },
  // Weather
  WEATHER: {
    CURRENT:  `${BASE}/weather/current`,
    FORECAST: `${BASE}/weather/forecast`
  },
  // Routes
  ROUTES: {
    CALCULATE: `${BASE}/routes/calculate`,
    GEOCODE:   `${BASE}/routes/geocode`,
    REVERSE:   `${BASE}/routes/reverse`,
    SAVED:     `${BASE}/routes/saved`
  },
  // History
  HISTORY: {
    LIST:   `${BASE}/history`,
    DETAIL: (id) => `${BASE}/history/${id}`
  },
  // Detection
  DETECTION: {
    UPLOAD:  `${BASE}/detection/upload`,
    RESULTS: `${BASE}/detection/results`,
    DETAIL:  (id) => `${BASE}/detection/${id}`
  },
  // Analytics
  ANALYTICS: {
    SUMMARY:        `${BASE}/analytics/summary`,
    TRAFFIC_TRENDS: `${BASE}/analytics/traffic-trends`,
    VEHICLE_STATS:  `${BASE}/analytics/vehicle-stats`,
    HOURLY:         `${BASE}/analytics/hourly`
  },
  // Dashboard
  DASHBOARD: {
    STATS:              `${BASE}/dashboard/stats`,
    NOTIFICATIONS:      `${BASE}/dashboard/notifications`,
    NOTIFICATION_READ:  (id) => `${BASE}/dashboard/notifications/${id}/read`,
    NOTIFICATIONS_ALL:  `${BASE}/dashboard/notifications/read-all`
  },
  // Profile
  PROFILE: {
    GET:      `${BASE}/profile`,
    UPDATE:   `${BASE}/profile`,
    PASSWORD: `${BASE}/profile/password`,
    AVATAR:   `${BASE}/profile/avatar`
  },
  // Admin
  ADMIN: {
    USERS:      `${BASE}/admin/users`,
    USER:       (id) => `${BASE}/admin/users/${id}`,
    STATS:      `${BASE}/admin/stats`,
    LOGS:       `${BASE}/admin/logs`
  }
};
