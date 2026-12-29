import React from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import { SectionHeading } from "../../ui/index.jsx";
import { categoriesData } from "../../../static/data";
import { CONDITION_GRADES } from "../../../static/refurbished";

/**
 * The white band directly beneath the hero.
 *
 * It does two jobs, in this order:
 *
 *  1. A trust ledge — four short statements about how the marketplace works,
 *     set tight under the hero so the dark band hands off to something solid
 *     rather than straight into a grid. Each line names a mechanism that
 *     actually exists in the application (admin shop approval, the mandatory
 *     grade on a refurbished listing, the stated warranty term, the refund
 *     request on a delivered order), and the grade count is read from
 *     `CONDITION_GRADES` so it cannot drift.
 *
 *  2. The category directory, rendered as **two labelled groups** rather than
 *     one flat wall of tiles. Shops here carry mixed inventory, so the flagship
 *     refurbished departments are shown first as large, tinted, primary tiles,
 *     and the general categories follow as a quieter compact row. That is the
 *     positioning made visible: refurbished electronics lead, everything else
 *     is honestly present but secondary.
 *
 * Every icon is inline SVG from `categoriesData`. The old hotlinked CDN
 * thumbnails were removed because they 404'd — nothing here loads a remote
 * image, so a tile can never render as a broken box.
 */

/** Rotating accents so the primary tiles read as a set, not a list. */
const TILE_TONES = [
  "from-brand-50 to-brand-100/70 text-brand-700",
  "from-teal-50 to-teal-100/70 text-teal-700",
  "from-sky-50 to-sky-100/70 text-sky-700",
  "from-amber-50 to-amber-100/70 text-amber-700",
  "from-rose-50 to-rose-100/70 text-rose-700",
];

const LedgeIcon = ({ children }) => (
  <svg
    width="22"
    height="22"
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

const TRUST_LEDGE = [
  {
    title: "Graded refurbished stock",
    body: `Pre-owned devices are graded against one published ${CONDITION_GRADES.length}-grade scale, not the seller's own wording.`,
    icon: (
      <LedgeIcon>
        <path d="M9 3.5H7.5A1.5 1.5 0 0 0 6 5v15a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 20V5a1.5 1.5 0 0 0-1.5-1.5H15" />
        <path d="M9 4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6H9V4.5Z" />
        <path d="m9.5 13 1.8 1.8 3.4-3.6" />
      </LedgeIcon>
    ),
  },
  {
    title: "Shops are approved",
    body: "An administrator reviews a shop while it trades, and a payout is only released on approval.",
    icon: (
      <LedgeIcon>
        <path d="M12 2.8 4.5 6v6c0 4.3 3.1 7.6 7.5 9.2 4.4-1.6 7.5-4.9 7.5-9.2V6L12 2.8Z" />
        <path d="m8.8 12 2.2 2.2 4.2-4.4" />
      </LedgeIcon>
    ),
  },
  {
    title: "Warranty stated upfront",
    body: "The term the seller commits to is printed on the listing, so you read it before you pay.",
    icon: (
      <LedgeIcon>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.2V12l3 1.8" />
      </LedgeIcon>
    ),
  },
  {
    title: "Refunds on a mis-grade",
    body: "If a delivered device sits below its stated grade, raise a refund request on the order.",
    icon: (
      <LedgeIcon>
        <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
        <path d="M3.4 4.6v4.3h4.3" />
      </LedgeIcon>
    ),
  },
];

const REFURBISHED_GROUP = "Refurbished devices";

const Categories = () => {
  const all = Array.isArray(categoriesData) ? categoriesData.filter(Boolean) : [];
  const refurbished = all.filter(
    (category) => category?.group === REFURBISHED_GROUP,
  );
  const general = all.filter(
    (category) => category?.group !== REFURBISHED_GROUP,
  );

  return (
    <section className="bg-white" aria-labelledby="categories-heading">
      <div className={styles.section}>
        {/* ---------------------------------------------------- trust ledge */}
        <ul className="grid gap-x-6 gap-y-5 border-b border-ink-200/70 py-8 sm:grid-cols-2 md:py-10 lg:grid-cols-4">
          {TRUST_LEDGE.map((item) => (
            <li key={item.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold text-ink-900">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-ink-500">
                  {item.body}
                </span>
              </span>
            </li>
          ))}
        </ul>

        {/* ------------------------------------------------ category groups */}
        <div className="py-14 md:py-20" id="categories">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
            Browse the marketplace
          </p>
          <SectionHeading
            title={<span id="categories-heading">Shop by category</span>}
            subtitle={
              general.length > 0
                ? `${refurbished.length} refurbished device departments, plus ${general.length} general categories from the same approved shops.`
                : `${refurbished.length} refurbished device departments.`
            }
            action={
              <Link
                to="/products"
                className="shrink-0 rounded-lg text-sm font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
              >
                View all listings
              </Link>
            }
          />

          {/* Primary group: the flagship departments, given the room. */}
          {refurbished.length > 0 && (
            <>
              <h3 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                {REFURBISHED_GROUP}
              </h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {refurbished.map((category, index) => (
                  <li key={category.id ?? category.title}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category.title)}`}
                      className="group flex h-full items-start gap-4 rounded-2xl border border-ink-200/70 bg-white p-4 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift md:p-5"
                    >
                      {/* Inline SVG, so a tile can never render as a broken
                          image. */}
                      <span
                        aria-hidden="true"
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br p-2.5 transition duration-500 group-hover:scale-105 md:h-14 md:w-14 md:p-3 ${
                          TILE_TONES[index % TILE_TONES.length]
                        }`}
                      >
                        {category.icon}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[15px] font-semibold leading-snug text-ink-900 md:text-base">
                          {category.title}
                        </span>
                        {category.subTitle && (
                          <span className="mt-1 block text-[12.5px] leading-relaxed text-ink-500">
                            {category.subTitle}
                          </span>
                        )}
                      </span>

                      <span
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-ink-300 transition duration-300 group-hover:translate-x-0.5 group-hover:text-brand-600"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 5 7 7-7 7" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Secondary group: present and honest, deliberately quieter. */}
          {general.length > 0 && (
            <>
              <h3 className="mt-12 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                Also on ReCell
              </h3>
              <p className="mt-1 text-[13px] text-ink-500">
                Brand-new general goods from the same shops. These listings are
                not graded — there is no wear to disclose on new stock.
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {general.map((category) => (
                  <li key={category.id ?? category.title}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category.title)}`}
                      className="group flex h-full items-center gap-2.5 rounded-xl border border-ink-200/70 bg-ink-50/60 px-3 py-2.5 transition hover:border-ink-300 hover:bg-white hover:shadow-soft"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center text-ink-400 transition group-hover:text-ink-700"
                      >
                        {category.icon}
                      </span>
                      <span className="min-w-0 text-[13px] font-medium leading-snug text-ink-700 group-hover:text-ink-900">
                        {category.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Categories;
