import React, { useEffect, useState, useCallback } from "react";
import { FiShield, FiUsers, FiActivity, FiTrash2, FiRefreshCw } from "react-icons/fi";
import { adminService } from "../../services/adminService";
import StatCard    from "../../components/common/StatCard";
import Badge       from "../../components/common/Badge";
import Pagination  from "../../components/common/Pagination";
import SearchBar   from "../../components/common/SearchBar";
import ConfirmModal from "../../components/modals/ConfirmModal";
import SkeletonCard from "../../components/loaders/SkeletonCard";
import { toast } from "react-toastify";
import { formatDate } from "../../utils/formatDate";

const Admin = () => {
  const [stats,      setStats]      = useState(null);
  const [users,      setUsers]      = useState([]);
  const [total,      setTotal]      = useState(0);
  const [page,       setPage]       = useState(1);
  const [search,     setSearch]     = useState("");
  const [loading,    setLoading]    = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [logs,       setLogs]       = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const limit = 15;

  useEffect(() => {
    adminService.getStats()
      .then((r) => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({ page, limit, search });
      setUsers(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch { toast.error("Failed to load users."); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.deleteUser(deleteTarget._id);
      toast.success(`User '${deleteTarget.name}' deleted.`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (e) { toast.error("Delete failed."); }
  };

  const handleToggleRole = async (user) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    try {
      await adminService.updateUser(user._id, { role: newRole });
      toast.success(`Role updated to ${newRole}.`);
      fetchUsers();
    } catch { toast.error("Update failed."); }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await adminService.getLogs({ lines: 50 });
      setLogs(res.data.data.logs || []);
    } catch { toast.error("Failed to load logs."); }
    finally { setLogsLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiShield className="text-red-400" /> Admin Panel
        </h1>
        <p className="text-slate-400 mt-1">System management and user administration.</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} lines={2} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Users"     value={stats?.users?.total ?? 0}       color="primary"  icon={FiUsers} />
          <StatCard title="Active Users"    value={stats?.users?.active ?? 0}      color="success"  icon={FiUsers} />
          <StatCard title="Total Predictions" value={stats?.predictions ?? 0}      color="accent"   icon={FiActivity} />
          <StatCard title="Total Detections"  value={stats?.detections ?? 0}       color="warning"  icon={FiActivity} />
        </div>
      )}

      {/* Users Table */}
      <div className="glass-card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-display font-bold text-white text-lg">User Management</h2>
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            onClear={() => { setSearch(""); setPage(1); }}
            placeholder="Search name or email..."
            className="w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {["Name", "Email", "Role", "Status", "Joined", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider pb-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="pt-4"><SkeletonCard lines={2} /></td></tr>
              ) : users.map((u) => (
                <tr key={u._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-slate-200 font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                  <td className="py-3 pr-4">
                    <Badge variant={u.role === "admin" ? "info" : "ghost"}>{u.role}</Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={u.isActive ? "success" : "danger"}>{u.isActive ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="py-3 pr-4 text-slate-500 text-xs">{formatDate(u.createdAt, { hour: undefined, minute: undefined })}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleToggleRole(u)}
                        className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition-colors">
                        {u.role === "admin" ? "Demote" : "Promote"}
                      </button>
                      <button onClick={() => setDeleteTarget(u)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
      </div>

      {/* Log Viewer */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-white text-lg">System Logs</h2>
          <button onClick={fetchLogs} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <FiRefreshCw size={14} className={logsLoading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
        {logs.length > 0 ? (
          <div className="bg-dark-900 rounded-xl p-4 max-h-72 overflow-y-auto font-mono text-xs space-y-1">
            {logs.map((log, i) => (
              <div key={i} className={`${log.level === "error" ? "text-red-400" : log.level === "warn" ? "text-yellow-400" : "text-slate-400"}`}>
                [{log.timestamp?.split("T")?.[1]?.slice(0, 8) || "--:--:--"}] [{log.level || "info"}] {log.message}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            Click Refresh to load server logs.
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete User"
        message={`Delete user "${deleteTarget?.name}" and all their data? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        danger
      />
    </div>
  );
};

export default Admin;
