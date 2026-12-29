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

/**
 * Storefront home page.
 *
 * ---------------------------------------------------------------------------
 * The home page rhythm contract
 * ---------------------------------------------------------------------------
 * Each section below owns a full-bleed `<section>`, so a surface can run edge
 * to edge, and all of them follow the same three rules:
 *
 *   1. Vertical rhythm — the band pads itself with `py-14 md:py-20`. No section
 *      sets `mt-*`/`mb-*` on itself any more, so the gap between any two bands
 *      is always two equal paddings and can never collapse or double up when a
 *      section renders nothing. The hero is the deliberate exception
 *      (`py-16 md:py-24 lg:py-28`) because it has to dominate.
 *
 *   2. Inner width — content sits in one `styles.section` container, so every
 *      heading on the page starts on the same left edge at every breakpoint.
 *
 *   3. Heading treatment — an uppercase eyebrow, then the shared
 *      `SectionHeading` primitive for title / supporting line / optional
 *      "view all" action. One pattern, repeated verbatim.
 *
 * ---------------------------------------------------------------------------
 * Surface order — the eye should never meet three identical bands in a row
 * ---------------------------------------------------------------------------
 *   Hero .............. dark, full-bleed; the loudest thing on the page
 *   Categories ........ white, opening with the trust ledge under the hero
 *   GradingScale ...... tinted band; the signature differentiator
 *   BestDeals ......... white and calm, so the product cards carry it
 *   Events ............ page-grey, so the two product grids do not merge
 *   FeaturesProduct ... white and calm
 *   Sponsord .......... dark closing band, bookending the hero
 *
 * The hero addresses buyers and the closing band addresses sellers, which is
 * the pair of jobs a marketplace home page actually has.
 */
const HomePage = () => (
  <div className="flex min-h-dvh flex-col">
    <Header activeHeading={1} />
    <main className="flex-1">
      <Hero />
      <Categories />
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
