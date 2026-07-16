import React from "react";
import { Outlet } from "react-router-dom";

const PublicLayout = () => (
  <div className="min-h-screen animated-bg">
    <Outlet />
  </div>
);

export default PublicLayout;
