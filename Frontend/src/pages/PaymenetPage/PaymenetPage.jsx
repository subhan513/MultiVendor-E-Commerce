import React from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import CheckoutSteps from "../../components/Checkout/CheckoutSteps.jsx";
import Payment from "../../components/Payment/Payment.jsx";

const PaymenetPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />
      <main className="flex-1 py-6 md:py-10">
        {/* Step 2 of 3 — taking payment */}
        <CheckoutSteps active={2} />
        <Payment />
      </main>
      <Footer />
    </div>
  );
};

export default PaymenetPage;
