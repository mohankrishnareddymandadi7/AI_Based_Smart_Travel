import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { FiBarChart2 } from "react-icons/fi";
import { analyticsService } from "../../services/analyticsService";
import StatCard    from "../../components/common/StatCard";
import SkeletonCard from "../../components/loaders/SkeletonCard";
import { TRAFFIC_LEVELS } from "../../constants/trafficLevels";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#94a3b8", font: { family: "Inter" } } },
    tooltip: {
      backgroundColor: "#1e293b",
      borderColor: "rgba(255,255,255,0.1)",
      borderWidth: 1,
      titleColor: "#f1f5f9",
      bodyColor: "#94a3b8"
    }
  },
  scales: {
    x: { ticks: { color: "#64748b" }, grid: { color: "rgba(255,255,255,0.04)" } },
    y: { ticks: { color: "#64748b" }, grid: { color: "rgba(255,255,255,0.04)" } }
  }
};

const Analytics = () => {
  const [summary,  setSummary]  = useState(null);
  const [trends,   setTrends]   = useState([]);
  const [hourly,   setHourly]   = useState([]);
  const [vehicles, setVehicles] = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getSummary(),
      analyticsService.getTrafficTrends({ days: 7 }),
      analyticsService.getHourly(),
      analyticsService.getVehicleStats()
    ]).then(([s, t, h, v]) => {
      setSummary(s.data.data);
      setTrends(t.data.data);
      setHourly(h.data.data.hourly || []);
      setVehicles(v.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Build traffic trends chart data grouped by date
  const trendDates = [...new Set(trends.map((t) => t._id.date))].sort();
  const trendDatasets = TRAFFIC_LEVELS.map((lvl) => ({
    label: lvl.label,
    data: trendDates.map((d) => {
      const entry = trends.find((t) => t._id.date === d && t._id.level === lvl.level);
      return entry ? entry.count : 0;
    }),
    borderColor: lvl.color,
    backgroundColor: lvl.color + "20",
    tension: 0.4,
    fill: false,
    pointRadius: 4
  }));

  // Hourly chart
  const hourlyData = {
    labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    datasets: [{
      label: "Predictions",
      data: hourly,
      backgroundColor: "rgba(59,130,246,0.6)",
      borderColor: "#3b82f6",
      borderRadius: 6,
      borderWidth: 1
    }]
  };

  // Vehicle doughnut
  const vehicleData = vehicles ? {
    labels: ["Cars", "Trucks", "Buses", "Motorcycles", "Bicycles", "Other"],
    datasets: [{
      data: [
        vehicles.totalCars, vehicles.totalTrucks, vehicles.totalBuses,
        vehicles.totalMotorcycles, vehicles.totalBicycles, vehicles.totalOther
      ],
      backgroundColor: ["#3b82f6","#f97316","#22c55e","#a855f7","#06b6d4","#94a3b8"],
      borderWidth: 0,
      hoverOffset: 8
    }]
  } : null;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiBarChart2 className="text-yellow-400" /> Analytics
        </h1>
        <p className="text-slate-400 mt-1">Insights from your traffic prediction and detection history.</p>
      </div>

      {/* Summary stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} lines={2} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Predictions"    value={summary?.totalPredictions ?? 0}         color="primary" />
          <StatCard title="Total Detections"     value={summary?.totalDetections ?? 0}          color="accent" />
          <StatCard title="This Month"           value={summary?.recentPredictionsCount ?? 0}   color="success" />
          <StatCard title="Avg Traffic Level"    value={summary?.avgTrafficLevel?.toFixed(1) ?? "—"} color="warning" />
        </div>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Trends */}
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-white mb-4">Traffic Level Trends (Last 7 Days)</h2>
          <div style={{ height: 260 }}>
            {trendDates.length > 0 ? (
              <Line data={{ labels: trendDates, datasets: trendDatasets }} options={chartDefaults} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">No trend data yet.</div>
            )}
          </div>
        </div>

        {/* Hourly breakdown */}
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-white mb-4">Predictions by Hour of Day</h2>
          <div style={{ height: 260 }}>
            {hourly.some((v) => v > 0) ? (
              <Bar data={hourlyData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">No hourly data yet.</div>
            )}
          </div>
        </div>

        {/* Vehicle doughnut */}
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-white mb-4">Vehicle Class Distribution</h2>
          <div style={{ height: 260 }}>
            {vehicleData && vehicleData.datasets[0].data.some((v) => v > 0) ? (
              <Doughnut
                data={vehicleData}
                options={{ ...chartDefaults, scales: undefined, cutout: "65%" }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">No detection data yet.</div>
            )}
          </div>
        </div>

        {/* Traffic level summary bar */}
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-white mb-4">Traffic Level Distribution</h2>
          <div style={{ height: 260 }}>
            {trendDatasets.some((ds) => ds.data.some((v) => v > 0)) ? (
              <Bar
                data={{
                  labels: TRAFFIC_LEVELS.map((l) => l.label),
                  datasets: [{
                    label: "Count",
                    data: TRAFFIC_LEVELS.map((l) => trendDatasets[l.level]?.data.reduce((a, b) => a + b, 0) || 0),
                    backgroundColor: TRAFFIC_LEVELS.map((l) => l.color + "99"),
                    borderColor: TRAFFIC_LEVELS.map((l) => l.color),
                    borderWidth: 1,
                    borderRadius: 6
                  }]
                }}
                options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">No data yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
