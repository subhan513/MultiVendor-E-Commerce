import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import ShopSetting from "../../components/Shop/ShopSetting.jsx";

const ShopSettingPage = () => (
  <DashboardLayout
    active={11}
    title="Shop settings"
    subtitle="Your public shop profile and contact details."
  >
    <ShopSetting />
  </DashboardLayout>
);

export default ShopSettingPage;
