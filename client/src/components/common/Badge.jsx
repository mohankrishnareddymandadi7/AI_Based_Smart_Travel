import React from "react";

const Badge = ({ children, variant = "primary", size = "sm" }) => {
  const variants = {
    primary: "bg-primary-500/20 text-primary-400 border-primary-500/30",
    success: "bg-success-500/20 text-green-400  border-green-500/30",
    warning: "bg-warning-500/20 text-yellow-400  border-yellow-500/30",
    danger:  "bg-danger-500/20  text-red-400     border-red-500/30",
    info:    "bg-accent-500/20  text-accent-400  border-accent-500/30",
    ghost:   "bg-slate-700/50   text-slate-300   border-slate-600/30"
  };
  const sizes = { sm: "px-2 py-0.5 text-xs", md: "px-3 py-1 text-sm" };

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
};

export default Badge;
