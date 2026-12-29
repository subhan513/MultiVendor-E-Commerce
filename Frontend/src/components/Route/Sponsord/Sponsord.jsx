import React from "react";
import { Link } from "react-router-dom";
import { AiOutlineArrowRight } from "react-icons/ai";
import styles from "../../../styles/styles";
import { CONDITION_GRADES } from "../../../static/refurbished";

/**
 * Closing band: what a seller actually gets on ReCell.
 *
 * ---------------------------------------------------------------------------
 * Why this replaced the sponsor strip
 * ---------------------------------------------------------------------------
 * This file used to render a "Trusted by leading brands on our marketplace"
 * row of five invented companies — Northwind, Lumen, Atelier, Verda, Orbit.
 * None of them exist and none of them sponsor anything, so the strip asserted
 * commercial relationships that are not real. An earlier revision had the same
 * section hotlinking third-party brand logos, which was worse. A marketplace
 * whose entire pitch is "the condition claim on a listing is one you can hold
 * the seller to" cannot open by faking its own partner list, so the section was
 * replaced rather than restyled.
 *
 * What stands here instead is true and checkable in this repository: each item
 * names a screen a seller really has (`src/routes/ShopRoutes.js` — create
 * listings, run events and coupons, handle orders, refunds and messages,
 * withdraw a balance once an administrator has approved the shop).
 *
 * It is also the right thing for this spot. The hero at the top of the page
 * speaks to buyers; this band closes the page speaking to sellers, and the dark
 * surface bookends the hero so the page ends on a deliberate note instead of
 * trailing off into the footer.
 */
const CapabilityIcon = ({ children }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const SELLER_CAPABILITIES = [
  {
    title: "List graded stock",
    body: `Publish a refurbished device against one of the ${CONDITION_GRADES.length} published grades, with its warranty term and battery health, or list brand-new goods as new.`,
    icon: (
      <CapabilityIcon>
        <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z" />
        <path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9" />
      </CapabilityIcon>
    ),
  },
  {
    title: "Run offers and coupons",
    body: "Launch a timed event on a product and issue discount codes from your own dashboard, without asking anyone to set it up for you.",
    icon: (
      <CapabilityIcon>
        <path d="M20.5 13.5 13 21a1.5 1.5 0 0 1-2.1 0l-7.4-7.4A1.5 1.5 0 0 1 3 12.5V4.5A1.5 1.5 0 0 1 4.5 3h8c.4 0 .8.2 1.1.4l7 7a1.5 1.5 0 0 1 0 2.1Z" />
        <path d="M7.5 7.5h.01" />
      </CapabilityIcon>
    ),
  },
  {
    title: "Handle orders end to end",
    body: "Track each order through its stages, answer buyers in the shop inbox, and work through refund requests on the same screen.",
    icon: (
      <CapabilityIcon>
        <path d="M4 6.5h16l-1.3 11a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8L4 6.5Z" />
        <path d="M8.5 9.5V5.8a3.5 3.5 0 0 1 7 0V9.5" />
      </CapabilityIcon>
    ),
  },
  {
    title: "Withdraw once approved",
    body: "Your balance builds as orders are delivered, and a withdrawal is released after an administrator has reviewed the shop.",
    icon: (
      <CapabilityIcon>
        <rect x="2.8" y="6" width="18.4" height="12" rx="2" />
        <path d="M2.8 10.5h18.4M6.5 14.5h3" />
      </CapabilityIcon>
    ),
  },
];

const Sponsord = () => (
  <section
    className="relative isolate overflow-hidden bg-ink-900"
    aria-labelledby="sell-on-shopo-heading"
  >
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10"
      style={{
        backgroundImage:
          "radial-gradient(80% 120% at 85% 10%, #312e81 0%, transparent 60%), radial-gradient(70% 100% at 8% 90%, #0f766e 0%, transparent 55%)",
      }}
    />

    <div className={`${styles.section} py-14 md:py-20`}>
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
            For sellers
          </p>
          <h2
            id="sell-on-shopo-heading"
            className="font-display text-2xl font-semibold tracking-tight text-white md:text-[32px] md:leading-[1.15]"
          >
            Open a store on ReCell
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 md:text-[15px]">
            Register a shop, list what you have and manage it yourself. You can
            list refurbished devices against the published grading scale or
            brand-new goods, and a buyer sees which one they are getting before
            they pay.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/shop-create"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-ink-900 shadow-lift transition hover:bg-brand-50 active:scale-[0.98]"
            >
              Create a seller account
              <AiOutlineArrowRight aria-hidden="true" />
            </Link>
            <Link
              to="/shop-login"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
            >
              Seller sign in
            </Link>
          </div>
        </div>

        <ul className="grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2">
          {SELLER_CAPABILITIES.map((capability) => (
            <li
              key={capability.title}
              className="bg-ink-900/70 p-5 backdrop-blur-sm md:p-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                {capability.icon}
              </span>
              <h3 className="mt-3.5 font-display text-[15px] font-semibold text-white">
                {capability.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/60">
                {capability.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Sponsord;
