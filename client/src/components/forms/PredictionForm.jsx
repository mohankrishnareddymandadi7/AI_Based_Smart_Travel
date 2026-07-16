import React, { useState, useEffect, useRef } from "react";
import { FiMapPin, FiSearch } from "react-icons/fi";
import { mapService } from "../../services/mapService";
import useDebounce from "../../hooks/useDebounce";
import Spinner from "../loaders/Spinner";

const PredictionForm = ({ onSubmit, loading }) => {
  const [query,   setQuery]   = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searching, setSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 400);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (debouncedQuery.length < 2) { setResults([]); return; }
    setSearching(true);
    mapService.geocode(debouncedQuery)
      .then((r) => setResults(r.data.data || []))
      .catch(() => setResults([]))
      .finally(() => setSearching(false));
  }, [debouncedQuery]);

  const handleSelect = (item) => {
    setSelected(item);
    setQuery(item.displayName.split(",")[0]);
    setResults([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selected) return;
    onSubmit({ lat: selected.lat, lng: selected.lng, locationName: selected.displayName.split(",")[0] });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative" ref={dropdownRef}>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Search Location
        </label>
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
            placeholder="Enter city or address..."
            className="w-full bg-dark-700/50 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors"
          />
          {searching && <div className="absolute right-3 top-1/2 -translate-y-1/2"><Spinner size="sm" /></div>}
        </div>

        {/* Autocomplete dropdown */}
        {results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 glass-card p-1 z-50 max-h-60 overflow-y-auto">
            {results.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelect(item)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2"
              >
                <FiMapPin size={14} className="text-primary-400 flex-shrink-0" />
                <span className="truncate">{item.displayName}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected coordinates display */}
      {selected && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-dark-700/50 border border-white/5 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Latitude</p>
            <p className="text-sm font-mono text-white">{selected.lat.toFixed(6)}</p>
          </div>
          <div className="bg-dark-700/50 border border-white/5 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Longitude</p>
            <p className="text-sm font-mono text-white">{selected.lng.toFixed(6)}</p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={!selected || loading}
        className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-semibold text-sm transition-all"
      >
        {loading ? <Spinner size="sm" color="white" /> : null}
        {loading ? "Predicting..." : "Predict Traffic"}
      </button>
    </form>
  );
};

export default PredictionForm;
