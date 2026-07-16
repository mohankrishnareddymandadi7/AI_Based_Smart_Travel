import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiActivity, FiCloud, FiCamera, FiMap, FiBarChart2, FiBell, FiArrowRight } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";

const FEATURES = [
  { icon: FiActivity, title: "AI Traffic Prediction",   desc: "Real-time traffic level forecasting powered by a trained Random Forest model with weather enrichment.", color: "text-primary-400",  bg: "bg-primary-500/10" },
  { icon: FiCloud,    title: "Live Weather Integration", desc: "Current conditions and 5-day forecasts via OpenWeatherMap API to plan your journey smarter.",         color: "text-cyan-400",    bg: "bg-cyan-500/10" },
  { icon: FiCamera,   title: "YOLOv8 Vehicle Detection", desc: "Upload any road image and get instant object detection with bounding boxes and vehicle counts.",       color: "text-accent-400",  bg: "bg-accent-500/10" },
  { icon: FiMap,      title: "Smart Route Planning",    desc: "OSRM-powered routing with turn-by-turn navigation and Nominatim geocoding on interactive Leaflet maps.", color: "text-green-400",   bg: "bg-green-500/10" },
  { icon: FiBarChart2,title: "Analytics Dashboard",     desc: "MongoDB aggregation pipelines visualized with Chart.js — traffic trends, hourly stats, vehicle charts.", color: "text-yellow-400",  bg: "bg-yellow-500/10" },
  { icon: FiBell,     title: "Real-time Notifications", desc: "Stay informed with unread notification badges and system alerts delivered to your dashboard.",          color: "text-pink-400",    bg: "bg-pink-500/10" },
];

const FeatureCard = ({ feature, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.08 }}
    whileHover={{ y: -4 }}
    className="glass-card p-6 group"
  >
    <div className={`w-12 h-12 rounded-2xl ${feature.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
      <feature.icon size={22} className={feature.color} />
    </div>
    <h3 className="font-display font-bold text-white mb-2">{feature.title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
  </motion.div>
);

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-screen px-4 py-24 text-center overflow-hidden">
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-600/15 rounded-full blur-3xl pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10 max-w-4xl mx-auto">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Powered by YOLOv8 &amp; Random Forest AI
          </motion.div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white leading-tight mb-6">
            <span className="gradient-text">AI-Powered</span><br />
            Smart Travel &amp;<br />
            Traffic Analysis
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Predict traffic in real-time, detect vehicles with computer vision,
            plan intelligent routes, and analyze patterns — all in one platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-2xl transition-all shadow-lg shadow-primary-900/30 glow-blue group"
            >
              Get Started Free
              <FiArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-4 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-semibold rounded-2xl transition-all hover:bg-white/5"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto">
            {[["YOLOv8", "Vehicle Detection"], ["Random Forest", "Traffic Prediction"], ["OpenStreetMap", "Route Planning"]].map(([val, label]) => (
              <div key={label} className="text-center">
                <p className="text-lg font-display font-bold text-white">{val}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-4 py-24 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-4xl font-display font-bold text-white mb-4">
            Everything You Need
          </motion.h2>
          <p className="text-slate-400 text-lg">A complete suite of AI-powered travel intelligence tools.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => <FeatureCard key={f.title} feature={f} index={i} />)}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="glass-card max-w-2xl mx-auto p-12">
          <h2 className="text-3xl font-display font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-slate-400 mb-8">Join and experience AI-powered traffic intelligence today.</p>
          <Link to={isAuthenticated ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-2xl transition-all">
            Launch App <FiArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
