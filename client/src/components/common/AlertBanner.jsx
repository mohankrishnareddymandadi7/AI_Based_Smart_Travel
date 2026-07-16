import React, { useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiAlertTriangle, FiX } from "react-icons/fi";

const AlertBanner = ({ variant = "info", message, onDismiss }) => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const config = {
    info:    { icon: FiInfo,          cls: "bg-blue-500/10 border-blue-500/30 text-blue-300" },
    success: { icon: FiCheckCircle,   cls: "bg-green-500/10 border-green-500/30 text-green-300" },
    warning: { icon: FiAlertTriangle, cls: "bg-yellow-500/10 border-yellow-500/30 text-yellow-300" },
    error:   { icon: FiAlertCircle,   cls: "bg-red-500/10 border-red-500/30 text-red-300" },
  };

  const { icon: Icon, cls } = config[variant];

  const dismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${cls} mb-4`}>
      <Icon size={18} className="flex-shrink-0 mt-0.5" />
      <p className="text-sm flex-1">{message}</p>
      <button onClick={dismiss} className="text-current opacity-60 hover:opacity-100 transition-opacity">
        <FiX size={16} />
      </button>
    </div>
  );
};

export default AlertBanner;
