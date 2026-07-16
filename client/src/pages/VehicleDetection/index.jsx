import React, { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCamera, FiUpload, FiX, FiTruck, FiEye } from "react-icons/fi";
import useDetection from "../../hooks/useDetection";
import Spinner from "../../components/loaders/Spinner";

const VEHICLE_ICONS = { car: "🚗", truck: "🚚", bus: "🚌", motorcycle: "🏍", bicycle: "🚲", person: "🚶", other: "🔵" };

const VehicleDetection = () => {
  const { loading, result, detect, setResult } = useDetection();
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handleFile = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
    detect(file);
  }, [detect]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFile(file);
  };

  const onInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setPreview(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiCamera className="text-accent-400" /> Vehicle Detection
        </h1>
        <p className="text-slate-400 mt-1">Upload a road image for AI-powered YOLOv8 vehicle detection.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Panel */}
        <div className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => !loading && inputRef.current?.click()}
            className={`relative glass-card p-10 text-center border-2 border-dashed cursor-pointer transition-all ${
              dragOver ? "border-primary-500 bg-primary-500/10" : "border-white/10 hover:border-white/20 hover:bg-white/5"
            } ${loading ? "cursor-wait" : ""}`}
          >
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInputChange} />
            {loading ? (
              <div className="flex flex-col items-center gap-3">
                <Spinner size="lg" color="primary" />
                <p className="text-slate-300 font-medium">Detecting vehicles...</p>
                <p className="text-slate-500 text-sm">This may take a few seconds</p>
              </div>
            ) : preview ? (
              <div>
                <img src={preview} alt="preview" className="max-h-48 max-w-full mx-auto rounded-xl object-contain mb-3" />
                <p className="text-slate-400 text-sm">Click or drop to replace</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="w-16 h-16 rounded-2xl bg-accent-500/10 flex items-center justify-center">
                  <FiUpload size={28} className="text-accent-400" />
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">Drop an image here</p>
                  <p className="text-slate-400 text-sm">or click to browse (JPG, PNG, WebP)</p>
                </div>
              </div>
            )}
          </div>

          {(preview || result) && (
            <button onClick={handleClear} className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-xl border border-white/5 transition-all">
              <FiX size={14} /> Clear
            </button>
          )}
        </div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {/* Result image */}
              {result.resultImagePath && (
                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FiEye size={16} className="text-accent-400" />
                    <h3 className="font-semibold text-white text-sm">Annotated Result</h3>
                  </div>
                  <img
                    src={`${process.env.REACT_APP_API_URL || ""}${result.resultImagePath}`}
                    alt="Detection result"
                    className="w-full rounded-xl object-contain max-h-64"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                </div>
              )}

              {/* Counts */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FiTruck size={18} className="text-green-400" />
                  <h3 className="font-display font-bold text-white">Detection Results</h3>
                  <span className="ml-auto text-xs text-slate-400">{result.processingTime}ms</span>
                </div>

                {/* Total */}
                <div className="text-center py-4 bg-white/5 rounded-xl mb-4">
                  <p className="text-4xl font-display font-bold text-white">{result.vehicleCount?.total ?? result.totalDetections ?? 0}</p>
                  <p className="text-slate-400 text-sm">Vehicles detected</p>
                </div>

                {/* Per class */}
                <div className="space-y-2">
                  {Object.entries(result.vehicleCount || {})
                    .filter(([k, v]) => k !== "total" && v > 0)
                    .map(([cls, count]) => (
                      <div key={cls} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-2">
                          <span>{VEHICLE_ICONS[cls] || "🔵"}</span>
                          <span className="capitalize text-slate-300 text-sm">{cls}</span>
                        </div>
                        <span className="text-white font-bold text-sm">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card flex flex-col items-center justify-center text-center p-12 min-h-64"
            >
              <div className="w-16 h-16 rounded-2xl bg-accent-500/10 flex items-center justify-center mb-4">
                <FiCamera size={28} className="text-accent-400" />
              </div>
              <p className="text-slate-400 text-sm">Upload an image to start vehicle detection.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VehicleDetection;
