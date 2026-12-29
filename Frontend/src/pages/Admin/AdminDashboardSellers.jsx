import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AllSellers from "../components/Admin/AllSellers.jsx";

const AdminDashboardSellers = () => (
  <AdminLayout active={3} title="Sellers" subtitle="SUBSellers">
    <AllSellers />
  </AdminLayout>
);

export default AdminDashboardSellers;
