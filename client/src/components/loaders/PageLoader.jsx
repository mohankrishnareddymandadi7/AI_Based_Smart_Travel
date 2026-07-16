// client/src/components/loaders/PageLoader.jsx
import React from "react";
import { motion } from "framer-motion";

const PageLoader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-dark-900 z-50">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4"
    >
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-primary-600 border-t-transparent animate-spin" />
        <div className="absolute inset-2 rounded-full border-4 border-accent-500 border-b-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.7s" }} />
      </div>
      <p className="text-slate-400 text-sm font-medium tracking-wide">Loading...</p>
    </motion.div>
  </div>
);

export default PageLoader;
