import React from "react";
import { motion } from "framer-motion";
import { FiMapPin, FiZap, FiClock } from "react-icons/fi";
import { getTrafficColor, getTrafficLabel, getTrafficBgClass } from "../../utils/getTrafficColor";
import { timeAgo } from "../../utils/formatDate";

const TrafficCard = ({ prediction }) => {
  if (!prediction) return null;
  const { location, trafficLevel, confidence, speed, createdAt } = prediction;
  const color = getTrafficColor(trafficLevel);
  const label = getTrafficLabel(trafficLevel);
  const bgClass = getTrafficBgClass(trafficLevel);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-5 border ${bgClass}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 text-slate-300">
          <FiMapPin size={14} className="text-slate-400" />
          <span className="text-sm font-medium">{location?.name || "Unknown Location"}</span>
        </div>
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: `${color}25`, color }}
        >
          {label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-3">
        <div className="text-center">
          <p className="text-2xl font-display font-bold" style={{ color }}>{trafficLevel}</p>
          <p className="text-xs text-slate-500">Level</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-display font-bold text-white">{Math.round((confidence || 0) * 100)}%</p>
          <p className="text-xs text-slate-500">Confidence</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-display font-bold text-white flex items-center justify-center gap-1">
            <FiZap size={16} className="text-yellow-400" />{speed || "—"}
          </p>
          <p className="text-xs text-slate-500">km/h</p>
        </div>
      </div>

      <div className="flex items-center gap-1 mt-3 text-xs text-slate-500">
        <FiClock size={11} />{timeAgo(createdAt)}
      </div>
    </motion.div>
  );
};

export default TrafficCard;
