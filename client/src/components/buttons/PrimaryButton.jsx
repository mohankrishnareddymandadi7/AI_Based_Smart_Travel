import React from "react";
import Spinner from "../loaders/Spinner";

const PrimaryButton = ({
  children,
  onClick,
  type = "button",
  loading = false,
  disabled = false,
  size = "md",
  className = "",
  icon: Icon,
  variant = "primary"
}) => {
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base"
  };
  const variants = {
    primary: "bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/30",
    accent:  "bg-accent-600 hover:bg-accent-500 text-white shadow-lg shadow-accent-900/30",
    outline: "border border-primary-500 text-primary-400 hover:bg-primary-500/10"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? <Spinner size="sm" color="white" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
};

export default PrimaryButton;
