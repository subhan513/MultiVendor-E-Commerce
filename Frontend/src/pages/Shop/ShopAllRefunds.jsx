import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import AllRefunds from "../../components/Shop/AllRefunds.jsx";

const ShopAllRefunds = () => (
  <DashboardLayout
    active={10}
    title="Refunds"
    subtitle="Refund requests waiting on your decision."
  >
    <AllRefunds />
  </DashboardLayout>
);

export default ShopAllRefunds;
