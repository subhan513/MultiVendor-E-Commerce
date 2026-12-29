import React from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import TrackOrder from "../../components/Profile/TrackOrder.jsx";

const TrackOrderPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />
      <main className="flex-1">
        <TrackOrder />
      </main>
      <Footer />
    </div>
  );
};

export default TrackOrderPage;
