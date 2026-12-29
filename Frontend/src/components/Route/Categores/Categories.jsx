import React from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import { brandingData, categoriesData } from "../../../static/data";

/** Rotating accents so the category grid reads as a set, not a list. */
const TILE_TONES = [
  "from-brand-50 to-brand-100",
  "from-amber-50 to-amber-100",
  "from-rose-50 to-rose-100",
  "from-emerald-50 to-emerald-100",
  "from-sky-50 to-sky-100",
];

const Categories = () => (
  <>
    <section className={`${styles.section}`} aria-label="Why shop with us">
      <ul className="grid grid-cols-2 gap-4 rounded-2xl border border-ink-200/70 bg-white p-5 shadow-soft md:grid-cols-4 md:gap-6 md:p-6">
        {brandingData?.map((item) => (
          <li key={item.id ?? item.title} className="flex items-start gap-3">
            <span className="shrink-0 text-amber-500" aria-hidden="true">
              {item.icon}
            </span>
            <span>
              <span className="block text-[13px] font-semibold text-ink-900 md:text-[15px]">
                {item.title}
              </span>
              <span className="block text-[11px] text-ink-500 md:text-[13px]">
                {item.Description}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>

    <section className={`${styles.section} mt-8 mb-12`} id="categories">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl">
            Shop by category
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {categoriesData?.length ?? 0} device departments, every listing
            graded and sold by a verified refurbisher.
          </p>
        </div>
        <Link
          to="/products"
          className="shrink-0 text-sm font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
        >
          View all
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
        {categoriesData?.map((category, index) => (
          <li key={category.id ?? category.title}>
            <Link
              to={`/products?category=${encodeURIComponent(category.title)}`}
              className={`group flex h-full items-start justify-between gap-3 overflow-hidden rounded-2xl border border-ink-200/70 bg-gradient-to-br ${
                TILE_TONES[index % TILE_TONES.length]
              } p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift`}
            >
              <span className="min-w-0">
                <span className="block font-display text-[14px] font-semibold leading-snug text-ink-900 md:text-[15px]">
                  {category.title}
                </span>
                {category.subTitle && (
                  <span className="mt-0.5 block text-[11px] leading-snug text-ink-500 md:text-[12px]">
                    {category.subTitle}
                  </span>
                )}
              </span>
              {/* Inline SVG, so a tile can never render as a broken image. */}
              <span
                aria-hidden="true"
                className="h-11 w-11 shrink-0 text-ink-700/70 transition duration-500 group-hover:scale-110 group-hover:text-brand-700 md:h-12 md:w-12"
              >
                {category.icon}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  </>
);

export default Categories;
