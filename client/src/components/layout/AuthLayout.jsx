import React from "react";
import { motion } from "framer-motion";

const AuthLayout = ({ children }) => (
  <div className="min-h-screen animated-bg flex items-center justify-center p-4">
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md"
    >
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 mb-4 shadow-lg glow-blue">
          <span className="text-2xl">🚦</span>
        </div>
        <h1 className="text-2xl font-display font-bold gradient-text">
          AI Smart Traffic
        </h1>
        <p className="text-slate-400 text-sm mt-1">Travel & Traffic Analysis System</p>
      </div>
      {/* Card */}
      <div className="glass-card p-8">
        {children}
      </div>
    </motion.div>
  </div>
);

export default AuthLayout;
