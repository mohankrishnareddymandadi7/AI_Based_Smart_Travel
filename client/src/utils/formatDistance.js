// client/src/utils/formatDistance.js
export const formatDistance = (meters) => {
  if (!meters && meters !== 0) return "—";
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
};

export const formatDuration = (seconds) => {
  if (!seconds && seconds !== 0) return "—";
  const mins = Math.ceil(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
};
