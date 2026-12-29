import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import AllProducts from "../../components/Shop/AllProducts.jsx";

const ShopAllProducts = () => (
  <DashboardLayout
    active={3}
    title="Products"
    subtitle="Everything you currently sell, with stock at a glance."
  >
    <AllProducts />
  </DashboardLayout>
);

export default ShopAllProducts;
