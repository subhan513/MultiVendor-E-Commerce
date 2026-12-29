import React from "react";
import AdminLayout from "../components/Admin/Layout/AdminLayout.jsx";
import AllProducts from "../components/Admin/AllProducts.jsx";

const AdminDashboardProducts = () => (
  <AdminLayout active={5} title="Products" subtitle="SUBProducts">
    <AllProducts />
  </AdminLayout>
);

export default AdminDashboardProducts;
