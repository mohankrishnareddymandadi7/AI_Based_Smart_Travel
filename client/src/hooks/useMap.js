// client/src/hooks/useMap.js
import { useState, useCallback } from "react";
import { mapService } from "../services/mapService";
import { extractApiErrors } from "../utils/validateForm";

const useMap = () => {
  const [loading,   setLoading]   = useState(false);
  const [route,     setRoute]     = useState(null);
  const [geocodeResults, setGeocodeResults] = useState([]);
  const [error,     setError]     = useState(null);

  const calculateRoute = useCallback(async (params) => {
    setLoading(true); setError(null);
    try {
      const res = await mapService.calculateRoute(params);
      setRoute(res.data.data);
      return res.data.data;
    } catch (err) { setError(extractApiErrors(err)); return null; }
    finally { setLoading(false); }
  }, []);

  const searchLocation = useCallback(async (query) => {
    if (!query.trim()) { setGeocodeResults([]); return; }
    try {
      const res = await mapService.geocode(query);
      setGeocodeResults(res.data.data);
    } catch { setGeocodeResults([]); }
  }, []);

  return { loading, route, geocodeResults, error, calculateRoute, searchLocation, setRoute };
};

export default useMap;
