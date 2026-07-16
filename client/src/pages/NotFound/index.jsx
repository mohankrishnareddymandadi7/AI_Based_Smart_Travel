import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";

const NotFound = () => (
  <div className="min-h-screen animated-bg flex flex-col items-center justify-center p-6 text-center">
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        animate={{ rotate: [0, -5, 5, -5, 0] }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="text-9xl font-display font-black gradient-text mb-6 leading-none"
      >
        404
      </motion.div>
      <h1 className="text-3xl font-display font-bold text-white mb-3">Page Not Found</h1>
      <p className="text-slate-400 max-w-md mx-auto mb-10">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-2xl transition-all"
      >
        <FiArrowLeft size={16} /> Back to Home
      </Link>
    </motion.div>
  </div>
);

export default NotFound;
