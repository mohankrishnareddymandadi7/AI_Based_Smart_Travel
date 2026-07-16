// client/src/hooks/useWeather.js
import { useState, useCallback } from "react";
import { weatherService } from "../services/weatherService";
import { extractApiErrors } from "../utils/validateForm";

const useWeather = () => {
  const [loading,  setLoading]  = useState(false);
  const [weather,  setWeather]  = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error,    setError]    = useState(null);

  const fetchWeather = useCallback(async (lat, lng) => {
    setLoading(true); setError(null);
    try {
      const [wRes, fRes] = await Promise.all([
        weatherService.getCurrent(lat, lng),
        weatherService.getForecast(lat, lng)
      ]);
      setWeather(wRes.data.data);
      setForecast(fRes.data.data);
    } catch (err) { setError(extractApiErrors(err)); }
    finally { setLoading(false); }
  }, []);

  return { loading, weather, forecast, error, fetchWeather };
};

export default useWeather;
