import React from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import UserOrderDetails from "../../components/UserOrderDetails/UserOrderDetails.jsx";

const OrdersDetailPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />
      <main className="flex-1">
        <UserOrderDetails />
      </main>
      <Footer />
    </div>
  );
};

export default OrdersDetailPage;
