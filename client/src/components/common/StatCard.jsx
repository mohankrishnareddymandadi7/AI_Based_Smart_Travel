import React from "react";
import { motion } from "framer-motion";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";

const StatCard = ({ title, value, icon: Icon, color = "primary", subtitle, change }) => {
  const colors = {
    primary: "from-primary-600/20 to-primary-800/10 border-primary-500/20 text-primary-400",
    accent:  "from-accent-600/20  to-accent-800/10  border-accent-500/20  text-accent-400",
    success: "from-green-600/20   to-green-800/10   border-green-500/20   text-green-400",
    warning: "from-yellow-600/20  to-yellow-800/10  border-yellow-500/20  text-yellow-400",
    danger:  "from-red-600/20     to-red-800/10     border-red-500/20     text-red-400",
  };

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`glass-card p-5 bg-gradient-to-br ${colors[color]} border`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        {Icon && (
          <div className={`p-2 rounded-xl bg-white/5`}>
            <Icon size={18} className={`text-${color}-400`} />
          </div>
        )}
      </div>
      <p className="text-3xl font-display font-bold text-white mb-1">{value ?? "—"}</p>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      {change !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
          {change >= 0 ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />}
          <span>{Math.abs(change)}% vs last week</span>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
