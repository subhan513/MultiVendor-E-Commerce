import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import AllEvents from "../../components/Shop/AllEvents.jsx";

const ShopAllEvents = () => (
  <DashboardLayout
    active={5}
    title="Events"
    subtitle="Time-boxed promotions running in your shop."
  >
    <AllEvents />
  </DashboardLayout>
);

export default ShopAllEvents;
