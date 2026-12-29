import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { AiOutlineArrowRight } from "react-icons/ai";
import styles from "../../../styles/styles";
import { safeSold } from "../storefront";

/**
 * Storefront hero.
 *
 * Deliberately self-contained: the visual is built from CSS gradients and an
 * inline SVG, so there is no third-party image to hotlink and nothing to 404.
 */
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

  const stats = [
    { label: "Products listed", value: productCount },
    { label: "Verified sellers", value: sellerCount },
    { label: "Items sold", value: unitsSold },
    { label: "Live events", value: eventCount },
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
            "radial-gradient(90% 120% at 12% 8%, #4f46e5 0%, transparent 55%), radial-gradient(70% 90% at 88% 18%, #f43f5e 0%, transparent 52%), linear-gradient(140deg, #0f172a 20%, #312e81 100%)",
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
              Multi-vendor marketplace
            </span>

            <h1
              id="hero-title"
              className="mt-5 max-w-[16ch] text-4xl font-semibold leading-[1.08] tracking-tight text-white md:text-6xl"
            >
              One cart.
              <br />
              <span className="bg-gradient-to-r from-brand-200 via-white to-accent-400 bg-clip-text text-transparent">
                Hundreds of sellers.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
              Shop electronics, fashion, beauty and home essentials from
              independent stores — every order protected by buyer guarantee,
              tracked end to end, and delivered free over $100.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-ink-900 shadow-lift transition hover:bg-brand-50 active:scale-[0.98]"
              >
                Shop Now
                <AiOutlineArrowRight aria-hidden="true" />
              </Link>
              <Link
                to="/shop-create"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                Start selling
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
          </div>

          {/* Decorative product collage — inline SVG, zero network cost. */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="absolute -inset-6 rounded-[40px] bg-white/5 blur-2xl" />
            <div className="relative grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-10">
                <HeroTile tone="from-brand-400/90 to-brand-600" label="Tech" />
                <HeroTile tone="from-amber-300/90 to-amber-500" label="Home" />
              </div>
              <div className="space-y-4">
                <HeroTile tone="from-accent-400/90 to-accent-600" label="Fashion" />
                <HeroTile tone="from-emerald-300/90 to-emerald-500" label="Beauty" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const HeroTile = ({ tone, label }) => (
  <div
    className={`flex h-40 flex-col justify-end rounded-2xl bg-gradient-to-br ${tone} p-4 shadow-float ring-1 ring-white/20`}
  >
    <svg viewBox="0 0 24 24" className="mb-2 h-7 w-7 text-white/80" fill="none">
      <path
        d="M4 8h16l-1.2 11a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M9 8V6.5a3 3 0 0 1 6 0V8"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
    <span className="text-sm font-semibold text-white">{label}</span>
  </div>
);

export default Hero;
