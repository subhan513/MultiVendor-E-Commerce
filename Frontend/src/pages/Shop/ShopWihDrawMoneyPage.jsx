import React from "react";
import DashboardLayout from "../../components/Shop/DashboardLayout";
import WithDrawMoney from "../../components/Shop/WithDrawMoney.jsx";

const ShopWithDrawMoneyPage = () => (
  <DashboardLayout
    active={7}
    title="Withdraw money"
    subtitle="Move your earnings to your bank account."
  >
    <WithDrawMoney />
  </DashboardLayout>
);

export default ShopWithDrawMoneyPage;
