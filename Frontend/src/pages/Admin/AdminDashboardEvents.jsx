import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AllEvents from "../components/Admin/AllEvents.jsx";

const AdminDashboardEvents = () => (
  <AdminLayout active={6} title="Events" subtitle="SUBEvents">
    <AllEvents />
  </AdminLayout>
);

export default AdminDashboardEvents;
