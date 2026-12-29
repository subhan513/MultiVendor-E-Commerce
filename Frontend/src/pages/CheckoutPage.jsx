import React from "react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import CheckoutSteps from "../components/Checkout/CheckoutSteps.jsx";
import Checkout from "../components/Checkout/Checkout.jsx";

const CheckoutPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />
      <main className="flex-1 py-6 md:py-10">
        {/* Step 1 of 3 — the shipping details */}
        <CheckoutSteps active={1} />
        <Checkout />
      </main>
      <Footer />
    </div>
  );
};

export default CheckoutPage;
