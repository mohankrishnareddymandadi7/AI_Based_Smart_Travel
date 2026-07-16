import React from "react";
import { motion } from "framer-motion";
import { getTrafficColor, getTrafficLabel } from "../../utils/getTrafficColor";
import { FiZap, FiCheckCircle } from "react-icons/fi";

const PredictionResult = ({ prediction }) => {
  if (!prediction) return null;

  const { trafficLevel, trafficLabel, confidence = 0, speed, weatherCondition } = prediction;
  const color = getTrafficColor(trafficLevel);

  // Circular confidence ring
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - confidence * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <FiCheckCircle size={18} className="text-green-400" />
        <h3 className="font-display font-bold text-white">Prediction Result</h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-8">
        {/* Confidence Ring */}
        <div className="relative flex items-center justify-center">
          <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
            <circle cx="64" cy="64" r={radius} strokeWidth="10" stroke="#1e293b" fill="none" />
            <motion.circle
              cx="64" cy="64" r={radius} strokeWidth="10"
              stroke={color} fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute text-center">
            <p className="text-2xl font-display font-bold text-white">{Math.round(confidence * 100)}%</p>
            <p className="text-xs text-slate-400">confidence</p>
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 space-y-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Traffic Level</p>
            <p className="text-3xl font-display font-bold" style={{ color }}>
              {trafficLabel || getTrafficLabel(trafficLevel)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-dark-700/50 rounded-xl p-3">
              <p className="text-xs text-slate-500 mb-1">Level Index</p>
              <p className="text-xl font-bold text-white">{trafficLevel} <span className="text-slate-500 text-sm">/ 4</span></p>
            </div>
            <div className="bg-dark-700/50 rounded-xl p-3">
              <p className="text-xs text-slate-500 mb-1">Est. Speed</p>
              <p className="text-xl font-bold text-white flex items-center gap-1">
                <FiZap size={14} className="text-yellow-400" />
                {speed ?? "—"} <span className="text-slate-500 text-sm">km/h</span>
              </p>
            </div>
          </div>

          {weatherCondition && (
            <div className="bg-dark-700/50 rounded-xl p-3">
              <p className="text-xs text-slate-500 mb-1">Weather Context</p>
              <p className="text-sm text-white capitalize">{weatherCondition}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default PredictionResult;
