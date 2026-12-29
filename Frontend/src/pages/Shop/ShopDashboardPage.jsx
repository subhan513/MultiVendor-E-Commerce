import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import DashboardHero from "../../components/Shop/DashboardHero.jsx";

const ShopDashboardPage = () => (
  <DashboardLayout
    active={1}
    title="Overview"
    subtitle="A live snapshot of your shop's performance."
  >
    <DashboardHero />
  </DashboardLayout>
);

export default ShopDashboardPage;
