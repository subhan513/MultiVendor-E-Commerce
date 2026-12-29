import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import AllOrders from "../../components/Shop/AllOrders.jsx";

const ShopAllOrders = () => (
  <DashboardLayout
    active={2}
    title="Orders"
    subtitle="Track and fulfil every order placed in your shop."
  >
    <AllOrders />
  </DashboardLayout>
);

export default ShopAllOrders;
