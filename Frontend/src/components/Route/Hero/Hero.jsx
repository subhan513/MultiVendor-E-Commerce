import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { AiOutlineArrowRight } from "react-icons/ai";
import styles from "../../../styles/styles";
import { safeSold } from "../storefront";
import { CONDITION_GRADES } from "../../../static/refurbished";

/**
 * Storefront hero.
 *
 * Two rules this section follows:
 *  - Deliberately self-contained: the visual is built from CSS gradients and
 *    inline SVG, so there is no third-party image to hotlink and nothing to
 *    404.
 *  - Every number shown is either derived from the live catalogue in redux or
 *    attributed to a named published source. Nothing is invented, because a
 *    refurbished marketplace that fakes its own trust signals has no case to
 *    make.
 */
/**
 * The checks a listing passes, in the order the application enforces them.
 * Each line names a mechanism that exists: admin shop approval, the mandatory
 * grade on the listing form, the warranty term the seller commits to, and the
 * refund request available on a delivered order.
 */
const LISTING_CHECKS = [
  {
    title: "The seller is approved",
    body: "A shop is reviewed by an administrator before and while it trades. Payouts are released on approval too.",
  },
  {
    title: "The device is graded",
    body: `Grading is mandatory on the listing form — one of ${CONDITION_GRADES.length} published grades, not the seller's own words.`,
  },
  {
    title: "A warranty term is stated",
    body: "The seller commits to a term on the listing, so the cover is visible before you pay rather than after.",
  },
  {
    title: "You can open a refund",
    body: "If a delivered device does not match its grade, request a refund on the order and the published definition is what the seller is held to.",
  },
];

const Hero = () => {
  const { allProducts } = useSelector((state) => state.product);
  const { allevents } = useSelector((state) => state.events);

  const productCount = Array.isArray(allProducts) ? allProducts.length : 0;
  const eventCount = Array.isArray(allevents) ? allevents.length : 0;
  const sellerCount = Array.isArray(allProducts)
    ? new Set(
        allProducts
          .map((product) => product?.shop?._id)
          .filter((id) => typeof id === "string" && id),
      ).size
    : 0;
  const unitsSold = Array.isArray(allProducts)
    ? allProducts.reduce((total, product) => total + safeSold(product?.sold_out), 0)
    : 0;

  /* Counts come straight from the catalogue the API returned, so an empty
     database honestly reads as zero rather than as a marketing figure. */
  const stats = [
    { label: "Graded listings", value: productCount },
    { label: "Approved refurbishers", value: sellerCount },
    { label: "Devices sold", value: unitsSold },
    { label: "Live deals", value: eventCount },
  ];

  return (
    <section
      className="relative overflow-hidden bg-ink-900"
      aria-labelledby="hero-title"
    >
      {/* Decorative background: pure CSS, no external assets. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(90% 120% at 12% 8%, #4f46e5 0%, transparent 55%), radial-gradient(70% 90% at 88% 18%, #0f766e 0%, transparent 52%), linear-gradient(140deg, #0f172a 20%, #312e81 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.4) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className={`${styles.section} relative py-16 md:py-24`}>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/90 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Certified refurbished electronics
            </span>

            <h1
              id="hero-title"
              className="mt-5 max-w-[18ch] text-4xl font-semibold leading-[1.08] tracking-tight text-white md:text-6xl"
            >
              Buy used tech
              <br />
              <span className="bg-gradient-to-r from-brand-200 via-white to-emerald-300 bg-clip-text text-transparent">
                without guessing.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
              Phones, laptops, consoles and cameras from refurbishers we have
              approved. Every listing carries a condition grade from the same
              published scale, a warranty term the seller commits to, and a
              refund request you can open if the device does not match its
              grade.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-ink-900 shadow-lift transition hover:bg-brand-50 active:scale-[0.98]"
              >
                Shop refurbished devices
                <AiOutlineArrowRight aria-hidden="true" />
              </Link>
              <Link
                to="/shop-create"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                Sell as a refurbisher
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="order-2 text-[11px] uppercase tracking-wide text-white/50">
                    {stat.label}
                  </dt>
                  <dd className="order-1 text-2xl font-semibold text-white">
                    {stat.value.toLocaleString("en-US")}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 max-w-xl border-l-2 border-emerald-400/60 pl-4 text-[13px] leading-relaxed text-white/55">
              The world generated 62 million tonnes of e-waste in 2022 and only
              22.3% of it was formally collected and recycled. Keeping a working
              device in use is the cheapest way to not add to that figure.
              <span className="mt-1 block text-[11px] uppercase tracking-wide text-white/40">
                Source: UN Global E-waste Monitor 2024
              </span>
            </p>
          </div>

          {/* What a listing has to clear before a buyer sees it. The grading
              scale has its own section further down the page, so this panel
              states the checks around it rather than repeating them. The grade
              count is read from CONDITION_GRADES so the claim cannot drift. */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[40px] bg-white/5 blur-2xl"
            />
            <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 shadow-float backdrop-blur-sm sm:p-6">
              <h2 className="font-display text-base font-semibold text-white sm:text-lg">
                What a device clears before you see it
              </h2>

              <ol className="mt-5 space-y-4">
                {LISTING_CHECKS.map((check, index) => (
                  <li key={check.title} className="flex gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[13px] font-bold text-white"
                    >
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">
                        {check.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-white/60">
                        {check.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>

              <Link
                to="/faq"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 transition hover:text-emerald-200 hover:underline"
              >
                Read how grading and refunds work
                <AiOutlineArrowRight aria-hidden="true" size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
