import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import DashboardMesssages from "../../components/Shop/DashboardMesssages.jsx";

const ShopInboxPage = () => (
  <DashboardLayout active={8}>
    <DashboardMesssages />
  </DashboardLayout>
);

export default ShopInboxPage;
