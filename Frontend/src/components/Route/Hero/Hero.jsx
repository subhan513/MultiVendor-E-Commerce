import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { AiOutlineArrowRight } from "react-icons/ai";
import styles from "../../../styles/styles";
import { CONDITION_GRADES } from "../../../static/refurbished";
import { catalogueProducts, useNow } from "../storefront";
import { DeviceShowcase } from "../illustrations/devices.jsx";

/**
 * Storefront hero — the dominant band on the home page.
 *
 * Three rules this section follows:
 *  - Deliberately self-contained: the visual is built from CSS gradients and
 *    inline SVG, so there is no third-party image to hotlink and nothing to
 *    404.
 *  - Every number shown is either derived from the live catalogue in redux or
 *    attributed to a named published source. Nothing is invented, because a
 *    refurbished marketplace that fakes its own trust signals has no case to
 *    make.
 *  - Claims are scoped. Shops here carry mixed inventory, so grading is stated
 *    as applying to refurbished listings rather than to "every listing" —
 *    brand-new stock has no wear to disclose, and overclaiming would make the
 *    grading promise worth less, not more.
 *  - The right-hand column is imagery, not prose. It used to be a numbered list
 *    of four paragraphs, which made the hero a wall of text at the exact point
 *    a visitor is deciding whether to stay. Those four checks are mechanisms
 *    the site demonstrates on its own pages — the grading band below, the
 *    condition report on a listing, the FAQ — so the hero now names them in a
 *    few words each and lets the pages carry the argument.
 */

/**
 * The checks a refurbished listing passes, in the order the application
 * enforces them. Each line names a mechanism that exists: admin shop approval,
 * the mandatory grade on the listing form, the warranty term the seller
 * commits to, and the refund request available on a delivered order.
 */
/**
 * The four checks a refurbished listing passes, each in a handful of words.
 * Every one names a mechanism that exists: admin shop approval, the mandatory
 * grade on the listing form, the warranty term the seller commits to, and the
 * refund request available on a delivered order.
 */
const LISTING_CHECKS = [
  "Seller approved by an admin",
  `Graded on ${CONDITION_GRADES.length} published grades`,
  "Warranty term stated upfront",
  "Refund if the grade is wrong",
];

const Hero = () => {
  const { allProducts } = useSelector((state) => state.product);
  const { allevents } = useSelector((state) => state.events);

  // Only what a visitor can actually browse: counting hidden stock
  // would promise listings that no filter on the site can reach.
  const products = catalogueProducts(allProducts);
  // "Running offers" has to mean offers that are running. An event whose
  // window has closed is history, and counting it here would put a number on
  // the hero that the offers section itself refuses to show.
  const now = useNow(60_000);
  const events = (Array.isArray(allevents) ? allevents : []).filter((event) => {
    const ends = new Date(event?.endDate ?? event?.Finish_Date ?? "").getTime();
    return Number.isFinite(ends) && ends > now;
  });

  const refurbishedCount = products.filter(
    (product) => product?.listingType === "refurbished",
  ).length;

  const shopCount = new Set(
    products
      .map((product) => product?.shop?._id)
      .filter((id) => typeof id === "string" && id),
  ).size;

  /* Counts come straight from the catalogue the API returned, so an empty
     database honestly reads as zero rather than as a marketing figure. */
  const stats = [
    { label: "Listings live", value: products.length },
    { label: "Refurbished", value: refurbishedCount },
    { label: "Active stores", value: shopCount },
    { label: "Running offers", value: events.length },
  ];

  return (
    <section
      className="relative isolate overflow-hidden bg-ink-900"
      aria-labelledby="hero-title"
    >
      {/* Decorative background: pure CSS, no external assets. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(90% 120% at 12% 8%, #4f46e5 0%, transparent 55%), radial-gradient(70% 90% at 88% 18%, #0f766e 0%, transparent 52%), linear-gradient(140deg, #0f172a 20%, #312e81 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.4) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      {/* Hands the hero off to the white band below instead of ending on a
          hard horizontal edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-ink-900/70"
      />

      <div className={`${styles.section} relative py-16 md:py-24 lg:py-28`}>
        <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
              />
              Certified refurbished electronics
            </span>

            <h1
              id="hero-title"
              className="mt-6 max-w-[18ch] text-[2.5rem] font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[3.75rem] xl:text-[4rem]"
            >
              Buy used tech
              <br />
              <span className="bg-gradient-to-r from-brand-200 via-white to-emerald-300 bg-clip-text text-transparent">
                without guessing.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70 md:text-lg">
              Phones, laptops, consoles and cameras — graded, warranted, and
              sold by refurbishers we have approved.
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
                Open a store on ReCell
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-[11px] uppercase tracking-[0.12em] text-white/50">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-semibold text-white md:text-[28px]">
                    {stat.value.toLocaleString("en-US")}
                  </dd>
                </div>
              ))}
            </dl>

            {/* The four checks, as chips rather than paragraphs. Each one is
                shown in full on the page it belongs to. */}
            <ul className="mt-9 flex flex-wrap gap-2">
              {LISTING_CHECKS.map((check) => (
                <li
                  key={check}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[12px] font-medium text-white/75"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  >
                    <path
                      d="m3 8.4 3.2 3.2L13 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {check}
                </li>
              ))}
            </ul>
          </div>

          {/* Imagery, not prose. The devices are drawn in code (see
              ../illustrations/devices.jsx), so there is nothing to hotlink and
              nothing to 404 — and no manufacturer's photograph standing in for
              stock nobody has listed yet.

              One grade chip rides on top of the artwork. It is the single piece
              of text here, because the grade is the whole proposition: it is
              read from CONDITION_GRADES, so it cannot name a grade the listing
              form does not enforce. */}
          <div className="relative">
            <DeviceShowcase />

            <div className="pointer-events-none absolute left-1/2 top-[6%] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/20 bg-ink-900/70 px-4 py-2 shadow-float backdrop-blur-sm sm:left-auto sm:right-[4%] sm:translate-x-0">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-400"
              />
              <span className="text-[12px] font-semibold tracking-tight text-white">
                {CONDITION_GRADES[0].label}
              </span>
              <span className="text-[11px] font-medium text-white/55">
                {CONDITION_GRADES[0].short}
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
