import React from "react";
import styles from "../../../styles/styles";

/**
 * Partner / payment-brand strip.
 *
 * Rendered as typographic marks instead of hotlinked logos: the previous
 * version pulled five third-party thumbnails plus an inline base64 PNG, all of
 * which were brittle and off-brand.
 */
const partners = [
  { name: "Northwind", tagline: "Electronics" },
  { name: "Lumen", tagline: "Home & Living" },
  { name: "Atelier", tagline: "Fashion" },
  { name: "Verda", tagline: "Beauty" },
  { name: "Orbit", tagline: "Gaming" },
];

const Sponsord = () => (
  <section
    className={`${styles.section} mb-12 hidden rounded-2xl border border-ink-200/70 bg-white px-6 py-8 shadow-soft sm:block`}
    aria-label="Featured partner brands"
  >
    <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400">
      Trusted by leading brands on our marketplace
    </p>
    <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:justify-between">
      {partners.map((partner) => (
        <li key={partner.name} className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ink-800 to-ink-900 text-sm font-bold text-white"
          >
            {partner.name.charAt(0)}
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[17px] font-semibold tracking-tight text-ink-700">
              {partner.name}
            </span>
            <span className="block text-[11px] uppercase tracking-wide text-ink-400">
              {partner.tagline}
            </span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export default Sponsord;
