// client/src/utils/getTrafficColor.js
import { TRAFFIC_LEVELS } from "../constants/trafficLevels";

export const getTrafficColor   = (level) => TRAFFIC_LEVELS[level]?.color     || "#eab308";
export const getTrafficLabel   = (level) => TRAFFIC_LEVELS[level]?.label     || "Unknown";
export const getTrafficBgClass = (level) => TRAFFIC_LEVELS[level]?.bgClass   || "traffic-bg-2";
export const getTrafficClass   = (level) => TRAFFIC_LEVELS[level]?.textClass || "traffic-2";
