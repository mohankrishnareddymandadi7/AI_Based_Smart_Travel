import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiActivity, FiCamera, FiMap, FiBell, FiArrowRight, FiClock } from "react-icons/fi";
import StatCard   from "../../components/common/StatCard";
import TrafficCard from "../../components/cards/TrafficCard";
import SkeletonCard from "../../components/loaders/SkeletonCard";
import { useAuth } from "../../hooks/useAuth";
import { useNotification } from "../../context/NotificationContext";
import api from "../../services/api";
import { ENDPOINTS } from "../../constants/apiEndpoints";
import { timeAgo } from "../../utils/formatDate";

const Dashboard = () => {
  const { user } = useAuth();
  const { setCount } = useNotification();
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(ENDPOINTS.DASHBOARD.STATS)
      .then((r) => {
        setStats(r.data.data);
        setCount(r.data.data.stats?.unreadNotifications || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [setCount]);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-display font-bold text-white">
          Welcome back, <span className="gradient-text">{user?.name?.split(" ")[0]}</span>! 👋
        </motion.h1>
        <p className="text-slate-400 mt-1">Here's your traffic intelligence overview.</p>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} lines={2} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard title="Total Predictions"  value={stats?.stats?.totalPredictions ?? 0}  icon={FiActivity} color="primary" />
          <StatCard title="Vehicle Detections" value={stats?.stats?.totalDetections ?? 0}   icon={FiCamera}   color="accent" />
          <StatCard title="Routes Calculated"  value={stats?.stats?.totalRoutes ?? 0}       icon={FiMap}      color="success" />
          <StatCard title="Unread Alerts"      value={stats?.stats?.unreadNotifications ?? 0} icon={FiBell}  color="warning" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Predictions */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-display font-bold text-white">Recent Predictions</h2>
            <Link to="/history" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <SkeletonCard key={i} lines={2} />)}</div>
          ) : stats?.recentPredictions?.length ? (
            <div className="space-y-3">
              {stats.recentPredictions.map((p) => <TrafficCard key={p._id} prediction={p} />)}
            </div>
          ) : (
            <div className="text-center py-12">
              <FiActivity size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No predictions yet.</p>
              <Link to="/traffic" className="text-primary-400 hover:text-primary-300 text-sm mt-2 inline-flex items-center gap-1">
                Make your first prediction <FiArrowRight size={13} />
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions + Latest Detection */}
        <div className="space-y-5">
          <div className="glass-card p-6">
            <h2 className="text-lg font-display font-bold text-white mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: "/traffic",  icon: FiActivity, label: "Predict Traffic",   color: "text-primary-400" },
                { to: "/map",      icon: FiMap,      label: "Plan a Route",      color: "text-green-400" },
                { to: "/detection",icon: FiCamera,   label: "Detect Vehicles",   color: "text-accent-400" },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                  <Icon size={18} className={color} />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{label}</span>
                  <FiArrowRight size={14} className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          {/* Latest Detection */}
          {stats?.latestDetection && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-display font-bold text-white mb-4">Latest Detection</h2>
              <div className="space-y-2">
                {Object.entries(stats.latestDetection.vehicleCount || {}).filter(([k]) => k !== "total").map(([k, v]) => v > 0 && (
                  <div key={k} className="flex items-center justify-between text-sm">
                    <span className="capitalize text-slate-400">{k}</span>
                    <span className="text-white font-medium">{v}</span>
                  </div>
                ))}
                <div className="border-t border-white/5 pt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-300 font-semibold">Total</span>
                  <span className="text-primary-400 font-bold">{stats.latestDetection.vehicleCount?.total}</span>
                </div>
                <p className="flex items-center gap-1 text-xs text-slate-500 mt-2"><FiClock size={11} />{timeAgo(stats.latestDetection.createdAt)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
