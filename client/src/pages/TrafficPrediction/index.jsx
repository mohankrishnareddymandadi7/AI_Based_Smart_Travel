import React from "react";
import { motion } from "framer-motion";
import { FiActivity } from "react-icons/fi";
import PredictionForm  from "../../components/forms/PredictionForm";
import PredictionResult from "./PredictionResult";
import useTraffic from "../../hooks/useTraffic";
import { TRAFFIC_LEVELS } from "../../constants/trafficLevels";

const TrafficPrediction = () => {
  const { loading, prediction, predict } = useTraffic();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiActivity className="text-primary-400" /> Traffic Prediction
        </h1>
        <p className="text-slate-400 mt-1">Search a location to get an AI-powered real-time traffic forecast.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-4">Enter Location</h2>
          <PredictionForm onSubmit={predict} loading={loading} />

          {/* Traffic Level Legend */}
          <div className="mt-6 pt-5 border-t border-white/5">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Traffic Level Legend</p>
            <div className="space-y-2">
              {TRAFFIC_LEVELS.map((lvl) => (
                <div key={lvl.level} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: lvl.color }} />
                    <span className="text-slate-300 font-medium">{lvl.label}</span>
                  </div>
                  <span className="text-slate-500">{lvl.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        <div>
          {prediction ? (
            <PredictionResult prediction={prediction} />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-6 h-full flex flex-col items-center justify-center text-center min-h-64"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary-600/10 flex items-center justify-center mb-4">
                <FiActivity size={28} className="text-primary-400" />
              </div>
              <p className="text-slate-400 text-sm">Search a location and click Predict Traffic to see results here.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrafficPrediction;
