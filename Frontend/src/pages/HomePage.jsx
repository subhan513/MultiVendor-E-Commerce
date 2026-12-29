import React from "react";
import Header from "../components/Layout/Header.jsx";
import Hero from "../components/Route/Hero/Hero.jsx";
import Categories from "../components/Route/Categores/Categories.jsx";
import GradingScale from "../components/Route/GradingScale/GradingScale.jsx";
import BestDeals from "../components/Route/BestDeals/BestDeals.jsx";
import FeaturesProduct from "../components/FeaturesProduct/FeaturesProduct.jsx";
import Events from "../components/Events/Events.jsx";
import Sponsord from "../components/Route/Sponsord/Sponsord.jsx";
import Footer from "../components/Layout/Footer.jsx";

const HomePage = () => (
  <div className="flex min-h-dvh flex-col">
    <Header activeHeading={1} />
    <main className="flex-1">
      <Hero />
      <div className="mt-10">
        <Categories />
      </div>
      <GradingScale />
      <BestDeals />
      <Events />
      <FeaturesProduct />
      <Sponsord />
    </main>
    <Footer />
  </div>
);

export default HomePage;
