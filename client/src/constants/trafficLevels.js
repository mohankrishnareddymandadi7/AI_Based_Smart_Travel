// client/src/constants/trafficLevels.js
export const TRAFFIC_LEVELS = [
  { level: 0, label: "Free Flow",  color: "#22c55e", bgClass: "traffic-bg-0", textClass: "traffic-0", description: "No congestion" },
  { level: 1, label: "Light",      color: "#84cc16", bgClass: "traffic-bg-1", textClass: "traffic-1", description: "Minor slowdowns" },
  { level: 2, label: "Moderate",   color: "#eab308", bgClass: "traffic-bg-2", textClass: "traffic-2", description: "Expect delays" },
  { level: 3, label: "Heavy",      color: "#f97316", bgClass: "traffic-bg-3", textClass: "traffic-3", description: "Significant delays" },
  { level: 4, label: "Severe",     color: "#ef4444", bgClass: "traffic-bg-4", textClass: "traffic-4", description: "Consider alternate route" }
];

export const getTrafficLevel = (level) => TRAFFIC_LEVELS[level] || TRAFFIC_LEVELS[2];

// client/src/constants/roles.js
export const ROLES = { USER: "user", ADMIN: "admin" };

// client/src/constants/mapConfig.js
export const MAP_CONFIG = {
  DEFAULT_CENTER: [17.385, 78.4867],  // Hyderabad, India
  DEFAULT_ZOOM: 12,
  MIN_ZOOM: 3,
  MAX_ZOOM: 19,
  TILE_URL: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};
