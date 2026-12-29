import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import AllCoupons from "../../components/Shop/AllCoupons.jsx";

const ShopAllCoupons = () => (
  <DashboardLayout
    active={9}
    title="Discount codes"
    subtitle="Create coupon codes customers can redeem at checkout."
  >
    <AllCoupons />
  </DashboardLayout>
);

export default ShopAllCoupons;
