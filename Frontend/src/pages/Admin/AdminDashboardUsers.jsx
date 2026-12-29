import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AllUsers from "../components/Admin/AllUsers.jsx";

const AdminDashboardUsers = () => (
  <AdminLayout active={4} title="Users" subtitle="SUBUsers">
    <AllUsers />
  </AdminLayout>
);

export default AdminDashboardUsers;
