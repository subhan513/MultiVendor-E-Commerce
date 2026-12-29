import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import CreateProduct from "../../components/Shop/CreateProduct.jsx";

const ShopCreateProduct = () => (
  <DashboardLayout
    active={4}
    title="Create product"
    subtitle="Add a new product to your catalogue."
  >
    <CreateProduct />
  </DashboardLayout>
);

export default ShopCreateProduct;
