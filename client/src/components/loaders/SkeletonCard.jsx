// client/src/components/loaders/SkeletonCard.jsx
import React from "react";
const SkeletonCard = ({ lines = 3 }) => (
  <div className="glass-card p-5 animate-pulse">
    <div className="h-4 bg-slate-700 rounded w-3/4 mb-4" />
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className={`h-3 bg-slate-700 rounded mb-2 ${i === lines - 1 ? "w-1/2" : "w-full"}`} />
    ))}
  </div>
);
export default SkeletonCard;
