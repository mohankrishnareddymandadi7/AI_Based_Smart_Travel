import React, { useEffect, useState, useCallback } from "react";
import { FiClock, FiTrash2, FiTrash } from "react-icons/fi";
import { historyService } from "../../services/historyService";
import TrafficCard   from "../../components/cards/TrafficCard";
import Pagination    from "../../components/common/Pagination";
import SkeletonCard  from "../../components/loaders/SkeletonCard";
import ConfirmModal  from "../../components/modals/ConfirmModal";
import { toast } from "react-toastify";
import { TRAFFIC_LEVELS } from "../../constants/trafficLevels";

const History = () => {
  const [predictions, setPredictions] = useState([]);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [filter,      setFilter]      = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const limit = 10;

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (filter !== "") params.trafficLevel = filter;
      const res = await historyService.getHistory(params);
      setPredictions(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch { toast.error("Failed to load history."); }
    finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleDelete = async (id) => {
    try {
      await historyService.delete(id);
      toast.success("Prediction deleted.");
      fetchHistory();
    } catch { toast.error("Delete failed."); }
  };

  const handleClearAll = async () => {
    try {
      await historyService.clearAll();
      toast.success("All predictions cleared.");
      setConfirmClear(false);
      fetchHistory();
    } catch { toast.error("Clear failed."); }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <FiClock className="text-yellow-400" /> Prediction History
          </h1>
          <p className="text-slate-400 mt-1">{total} total predictions</p>
        </div>
        <button onClick={() => setConfirmClear(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 hover:text-red-300 rounded-xl text-sm font-medium transition-all">
          <FiTrash size={14} /> Clear All
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => { setFilter(""); setPage(1); }}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === "" ? "bg-primary-600 text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}`}>
          All
        </button>
        {TRAFFIC_LEVELS.map((lvl) => (
          <button key={lvl.level} onClick={() => { setFilter(String(lvl.level)); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === String(lvl.level) ? "text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}`}
            style={filter === String(lvl.level) ? { backgroundColor: lvl.color + "40", borderColor: lvl.color, border: "1px solid" } : {}}>
            {lvl.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} lines={3} />)}
        </div>
      ) : predictions.length ? (
        <div className="space-y-3">
          {predictions.map((p) => (
            <div key={p._id} className="relative group">
              <TrafficCard prediction={p} />
              <button
                onClick={() => handleDelete(p._id)}
                className="absolute top-3 right-3 p-1.5 bg-dark-800/80 rounded-lg text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
          <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
        </div>
      ) : (
        <div className="glass-card p-16 text-center">
          <FiClock size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No predictions found.</p>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmClear}
        title="Clear All History"
        message="This will permanently delete all your prediction records. This action cannot be undone."
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
        danger
      />
    </div>
  );
};

export default History;
