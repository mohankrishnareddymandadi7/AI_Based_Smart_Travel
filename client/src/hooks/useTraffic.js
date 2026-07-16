// client/src/hooks/useTraffic.js
import { useState, useCallback } from "react";
import { trafficService } from "../services/trafficService";
import { toast } from "react-toastify";
import { extractApiErrors } from "../utils/validateForm";

const useTraffic = () => {
  const [loading,    setLoading]    = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error,      setError]      = useState(null);

  const predict = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await trafficService.predict(data);
      setPrediction(res.data.data.prediction);
      return res.data.data.prediction;
    } catch (err) {
      const msg = extractApiErrors(err);
      setError(msg);
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, prediction, error, predict, setPrediction };
};

export default useTraffic;
