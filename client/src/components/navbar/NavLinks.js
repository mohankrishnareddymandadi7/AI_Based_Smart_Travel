import {
  FiHome, FiActivity, FiMap, FiCloud, FiClock,
  FiBarChart2, FiCamera, FiUser, FiShield
} from "react-icons/fi";

export const NAV_LINKS = [
  { label: "Dashboard",         path: "/dashboard",  icon: FiHome     },
  { label: "Traffic Prediction",path: "/traffic",    icon: FiActivity },
  { label: "Maps",              path: "/map",         icon: FiMap      },
  { label: "Weather",           path: "/weather",     icon: FiCloud    },
  { label: "History",           path: "/history",     icon: FiClock    },
  { label: "Analytics",         path: "/analytics",   icon: FiBarChart2},
  { label: "Vehicle Detection", path: "/detection",   icon: FiCamera   },
  { label: "Profile",           path: "/profile",     icon: FiUser     },
];

export const ADMIN_LINKS = [
  { label: "Admin Panel",       path: "/admin",       icon: FiShield   },
];
