import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import CreateEvent from "../../components/Shop/CreateEvent.jsx";

const ShopCreateEvents = () => (
  <DashboardLayout
    active={6}
    title="Create event"
    subtitle="Run a limited-time promotion on a product."
  >
    <CreateEvent />
  </DashboardLayout>
);

export default ShopCreateEvents;
