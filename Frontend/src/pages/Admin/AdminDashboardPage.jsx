import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AdminDashboardMain from "../components/Admin/AdminDashboardMain.jsx";

const AdminDashboardPage = () => (
  <AdminLayout active={1} title="Platform overview" subtitle="SUBPlatform overview">
    <AdminDashboardMain />
  </AdminLayout>
);

export default AdminDashboardPage;
