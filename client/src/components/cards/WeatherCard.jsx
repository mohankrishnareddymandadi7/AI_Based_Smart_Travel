import React from "react";
import { FiDroplet, FiWind, FiEye } from "react-icons/fi";

const WeatherCard = ({ weather }) => {
  if (!weather) return null;

  return (
    <div className="glass-card p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-display font-bold text-white">{weather.city}</h3>
          <p className="text-slate-400 text-sm capitalize">{weather.description}</p>
        </div>
        {weather.icon && (
          <img
            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            alt={weather.description}
            className="w-16 h-16"
          />
        )}
      </div>

      <div className="flex items-end gap-2 mb-5">
        <span className="text-5xl font-display font-bold text-white">
          {Math.round(weather.temperature)}°
        </span>
        <span className="text-slate-400 mb-2">C</span>
        <span className="text-slate-400 text-sm mb-2 ml-2">
          Feels like {Math.round(weather.feelsLike)}°
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <WeatherStat icon={FiDroplet} label="Humidity" value={`${weather.humidity}%`} color="text-blue-400" />
        <WeatherStat icon={FiWind}    label="Wind"     value={`${weather.windSpeed} m/s`} color="text-cyan-400" />
        <WeatherStat icon={FiEye}     label="Visibility" value={weather.visibility ? `${(weather.visibility / 1000).toFixed(1)}km` : "—"} color="text-slate-300" />
      </div>
    </div>
  );
};

const WeatherStat = ({ icon: Icon, label, value, color }) => (
  <div className="text-center p-3 rounded-xl bg-white/5">
    <Icon size={18} className={`${color} mx-auto mb-1`} />
    <p className="text-white font-semibold text-sm">{value}</p>
    <p className="text-slate-500 text-xs">{label}</p>
  </div>
);

export default WeatherCard;
