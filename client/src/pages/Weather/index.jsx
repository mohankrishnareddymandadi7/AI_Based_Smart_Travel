import React, { useState } from 'react';
import { getCurrentWeather, getForecast } from '../../services/weatherApi';

const Weather = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError(null);
    setWeather(null);
    setForecast([]);

    try {
      const currentData = await getCurrentWeather(city);
      setWeather(currentData);
      
      const forecastData = await getForecast(city);
      setForecast(forecastData.forecast || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-white mb-6">Weather Forecast</h1>
      
      {/* Search Box */}
      <form onSubmit={handleSearch} className="flex gap-4 mb-8">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name (e.g. Hyderabad)"
          className="flex-1 bg-slate-800 text-white border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center my-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg mb-8">
          {error}
        </div>
      )}

      {/* Weather Results */}
      {weather && (
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">{weather.city}</h2>
              <p className="text-slate-400 capitalize">{weather.description}</p>
            </div>
            <div className="flex items-center gap-4">
              <img 
                src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
                alt="weather icon"
                className="w-16 h-16"
              />
              <span className="text-4xl font-bold text-white">{weather.temperature}°C</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Humidity</p>
              <p className="text-white font-medium text-lg">{weather.humidity}%</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Pressure</p>
              <p className="text-white font-medium text-lg">{weather.pressure} hPa</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Wind Speed</p>
              <p className="text-white font-medium text-lg">{weather.windSpeed} m/s</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Visibility</p>
              <p className="text-white font-medium text-lg">{weather.visibility / 1000} km</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Sunrise</p>
              <p className="text-white font-medium text-lg">{formatTime(weather.sunrise)}</p>
            </div>
            <div className="bg-slate-700/50 p-4 rounded-lg">
              <p className="text-slate-400 text-sm mb-1">Sunset</p>
              <p className="text-white font-medium text-lg">{formatTime(weather.sunset)}</p>
            </div>
          </div>
        </div>
      )}

      {/* 5-Day Forecast */}
      {forecast && forecast.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-white mb-4">5-Day Forecast</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {/* Filter to roughly 1 entry per day (forecast is every 3 hours) */}
            {forecast.filter((_, idx) => idx % 8 === 0).map((day, idx) => (
              <div key={idx} className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center flex flex-col items-center">
                <p className="text-slate-400 text-sm mb-2">
                  {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <img 
                  src={`https://openweathermap.org/img/wn/${day.icon}.png`} 
                  alt="weather icon"
                  className="w-12 h-12 mb-2"
                />
                <p className="text-white font-bold text-lg">{day.temp}°C</p>
                <p className="text-slate-500 text-xs capitalize truncate w-full">{day.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
