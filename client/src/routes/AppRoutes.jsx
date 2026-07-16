// client/src/routes/AppRoutes.jsx
import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import AdminRoute   from "./AdminRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import PublicLayout    from "../components/layout/PublicLayout";
import PageLoader      from "../components/loaders/PageLoader";

// ── Lazy loaded pages ───────────────────────────────────────
const Home              = lazy(() => import("../pages/Home"));
const Login             = lazy(() => import("../pages/Login"));
const Register          = lazy(() => import("../pages/Register"));
const Dashboard         = lazy(() => import("../pages/Dashboard"));
const TrafficPrediction = lazy(() => import("../pages/TrafficPrediction"));
const MapPage           = lazy(() => import("../pages/Map"));
const Weather           = lazy(() => import("../pages/Weather"));
const History           = lazy(() => import("../pages/History"));
const Analytics         = lazy(() => import("../pages/Analytics"));
const VehicleDetection  = lazy(() => import("../pages/VehicleDetection"));
const Profile           = lazy(() => import("../pages/Profile"));
const Admin             = lazy(() => import("../pages/Admin"));
const NotFound          = lazy(() => import("../pages/NotFound"));

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      {/* ── Public Routes ── */}
      <Route element={<PublicLayout />}>
        <Route path="/"         element={<Home />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* ── Private Routes (authenticated users) ── */}
      <Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
        <Route path="/dashboard"         element={<Dashboard />} />
        <Route path="/traffic"           element={<TrafficPrediction />} />
        <Route path="/map"               element={<MapPage />} />
        <Route path="/weather"           element={<Weather />} />
        <Route path="/history"           element={<History />} />
        <Route path="/analytics"         element={<Analytics />} />
        <Route path="/detection"         element={<VehicleDetection />} />
        <Route path="/profile"           element={<Profile />} />
      </Route>

      {/* ── Admin Routes ── */}
      <Route element={<AdminRoute><DashboardLayout /></AdminRoute>}>
        <Route path="/admin"             element={<Admin />} />
      </Route>

      {/* ── Fallbacks ── */}
      <Route path="/404"    element={<NotFound />} />
      <Route path="*"       element={<Navigate to="/404" replace />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
