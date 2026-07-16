// client/src/components/loaders/Spinner.jsx
import React from "react";
const Spinner = ({ size = "md", color = "primary" }) => {
  const sizes = { sm: "w-4 h-4 border-2", md: "w-8 h-8 border-2", lg: "w-12 h-12 border-4" };
  const colors = { primary: "border-primary-500", white: "border-white", accent: "border-accent-500" };
  return (
    <div className={`${sizes[size]} ${colors[color]} rounded-full border-t-transparent animate-spin inline-block`} />
  );
};
export default Spinner;
