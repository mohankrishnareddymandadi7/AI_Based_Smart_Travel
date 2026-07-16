// client/src/hooks/useDetection.js
import { useState, useCallback } from "react";
import { detectionService } from "../services/detectionService";
import { toast } from "react-toastify";
import { extractApiErrors } from "../utils/validateForm";

const useDetection = () => {
  const [loading,   setLoading]   = useState(false);
  const [result,    setResult]    = useState(null);
  const [history,   setHistory]   = useState([]);
  const [error,     setError]     = useState(null);

  const detect = useCallback(async (file) => {
    setLoading(true); setError(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await detectionService.upload(formData);
      setResult(res.data.data);
      toast.success("Detection completed!");
      return res.data.data;
    } catch (err) {
      const msg = extractApiErrors(err);
      setError(msg);
      toast.error(msg);
      return null;
    } finally { setLoading(false); }
  }, []);

  const fetchHistory = useCallback(async (params = {}) => {
    try {
      const res = await detectionService.getResults(params);
      setHistory(res.data.data);
    } catch {}
  }, []);

  return { loading, result, history, error, detect, fetchHistory, setResult };
};

export default useDetection;
