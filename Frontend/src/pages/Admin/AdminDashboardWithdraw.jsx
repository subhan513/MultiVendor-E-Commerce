import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AllWithdraw from "../components/Admin/AllWithdraw.jsx";

const AdminDashboardWithdraw = () => (
  <AdminLayout active={7} title="Withdrawal requests" subtitle="SUBWithdrawal requests">
    <AllWithdraw />
  </AdminLayout>
);

export default AdminDashboardWithdraw;
