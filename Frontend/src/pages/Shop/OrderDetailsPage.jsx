import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import OrderDetails from "../../components/Shop/OrderDetails.jsx";

const OrderDetailsPage = () => (
  <DashboardLayout active={2}>
    <OrderDetails />
  </DashboardLayout>
);

export default OrderDetailsPage;
