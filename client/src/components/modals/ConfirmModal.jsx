import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import PrimaryButton from "../buttons/PrimaryButton";
import { FiX } from "react-icons/fi";

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, danger = false }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60"
          onClick={onCancel}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative glass-card p-6 w-full max-w-md z-10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-bold text-white">{title}</h3>
            <button onClick={onCancel} className="text-slate-400 hover:text-white"><FiX size={20} /></button>
          </div>
          <p className="text-slate-300 text-sm mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <PrimaryButton
              onClick={onConfirm}
              variant={danger ? "primary" : "primary"}
              className={danger ? "!bg-red-600 hover:!bg-red-500" : ""}
            >
              Confirm
            </PrimaryButton>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export default ConfirmModal;
