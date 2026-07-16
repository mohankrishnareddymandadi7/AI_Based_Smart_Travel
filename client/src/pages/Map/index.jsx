import React, { useEffect, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { FiMap, FiNavigation, FiSearch, FiClock, FiArrowRight } from "react-icons/fi";
import { mapService }  from "../../services/mapService";
import useDebounce     from "../../hooks/useDebounce";
import { MAP_CONFIG }  from "../../constants/mapConfig";

// Fix Leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const originIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});
const destIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

// Map click handler component
const ClickHandler = ({ onClick }) => {
  useMapEvents({ click: (e) => onClick(e.latlng) });
  return null;
};

const LocationInput = ({ label, value, onChange, onSelect, placeholder }) => {
  const [results, setResults] = useState([]);
  const debouncedV = useDebounce(value, 400);

  useEffect(() => {
    if (debouncedV.length < 2) { setResults([]); return; }
    mapService.geocode(debouncedV)
      .then((r) => setResults(r.data.data || []))
      .catch(() => setResults([]));
  }, [debouncedV]);

  return (
    <div className="relative">
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-dark-700 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors"
        />
      </div>
      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 glass-card p-1 z-50 max-h-44 overflow-y-auto">
          {results.map((item, idx) => (
            <button key={idx} type="button" onClick={() => { onSelect(item); setResults([]); onChange(item.displayName.split(",")[0]); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors truncate">
              {item.displayName}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Map = () => {
  const [origin,      setOrigin]      = useState(null);
  const [destination, setDestination] = useState(null);
  const [originQ,     setOriginQ]     = useState("");
  const [destQ,       setDestQ]       = useState("");
  const [route,       setRoute]       = useState(null);
  const [loading,     setLoading]     = useState(false);

  const calculateRoute = async () => {
    if (!origin || !destination) return;
    setLoading(true);
    try {
      const res = await mapService.calculateRoute({
        originLat: origin.lat, originLng: origin.lng,
        destLat:   destination.lat, destLng: destination.lng
      });
      setRoute(res.data.data);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const handleMapClick = useCallback((latlng) => {
    if (!origin) setOrigin(latlng);
    else if (!destination) setDestination(latlng);
  }, [origin, destination]);

  return (
    <div className="max-w-7xl mx-auto h-full">
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiMap className="text-green-400" /> Route Planner
        </h1>
        <p className="text-slate-400 mt-1">Search locations or click the map to set origin and destination.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card p-5 space-y-4">
            <LocationInput label="Origin" value={originQ} onChange={setOriginQ}
              onSelect={(item) => setOrigin({ lat: item.lat, lng: item.lng })}
              placeholder="Start location..." />
            <LocationInput label="Destination" value={destQ} onChange={setDestQ}
              onSelect={(item) => setDestination({ lat: item.lat, lng: item.lng })}
              placeholder="End location..." />
            <button
              onClick={calculateRoute}
              disabled={!origin || !destination || loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <FiNavigation size={15} />
              {loading ? "Calculating..." : "Get Route"}
            </button>
            <button
              onClick={() => { setOrigin(null); setDestination(null); setRoute(null); setOriginQ(""); setDestQ(""); }}
              className="w-full py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
            >
              Clear
            </button>
          </div>

          {/* Route info */}
          {route && (
            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display font-semibold text-white">Route Details</h3>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Distance</span>
                <span className="text-white font-semibold">{route.distance} km</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Duration</span>
                <span className="text-white font-semibold flex items-center gap-1"><FiClock size={13} />{route.duration} min</span>
              </div>
              {route.steps?.length > 0 && (
                <div className="border-t border-white/5 pt-3">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Turn-by-turn</p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {route.steps.slice(0, 8).map((step, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <FiArrowRight size={11} className="text-primary-400 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-300">{step.instruction || step.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="lg:col-span-3 h-[600px] rounded-2xl overflow-hidden">
          <MapContainer
            center={MAP_CONFIG.DEFAULT_CENTER}
            zoom={MAP_CONFIG.DEFAULT_ZOOM}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url={MAP_CONFIG.TILE_URL} attribution={MAP_CONFIG.ATTRIBUTION} />
            <ClickHandler onClick={handleMapClick} />
            {origin      && <Marker position={[origin.lat, origin.lng]}           icon={originIcon}><Popup>Origin</Popup></Marker>}
            {destination && <Marker position={[destination.lat, destination.lng]} icon={destIcon}><Popup>Destination</Popup></Marker>}
            {route?.waypoints && (
              <Polyline positions={route.waypoints} color="#3b82f6" weight={5} opacity={0.8} />
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default Map;
