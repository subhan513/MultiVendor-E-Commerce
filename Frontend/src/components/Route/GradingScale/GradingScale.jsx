import React from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import { CONDITION_GRADES } from "../../../static/refurbished";

/**
 * The marketplace's published condition scale, stated on the homepage.
 *
 * This is the section the whole storefront turns on. A buyer cannot inspect a
 * used device before paying, so without a published, shared vocabulary every
 * listing is a gamble and buyers rationally discount all of them — the "market
 * for lemons" outcome. Printing the scale publicly is what turns a seller's
 * one-word grade into a claim they can be held to, and what makes two
 * listings from two different sellers comparable at all.
 *
 * It is rendered from `CONDITION_GRADES`, the same source the seller grades
 * against and the product page reports from, so the published promise and the
 * enforced vocabulary can never drift apart.
 */
const GradingScale = () => (
  <section
    className={`${styles.section} my-14`}
    id="grading-scale"
    aria-labelledby="grading-scale-heading"
  >
    <div className="overflow-hidden rounded-3xl border border-ink-200/70 bg-white shadow-card">
      <div className="border-b border-ink-200/70 bg-gradient-to-br from-brand-50 via-white to-accent-50/40 px-5 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-brand-600/15">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              Every listing is graded
            </span>
            <h2
              id="grading-scale-heading"
              className="mt-3 font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl"
            >
              How we grade a used device
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 md:text-[15px]">
              You cannot hold a device before you buy it, so guessing from
              photos is not good enough. Every seller on Recircle grades against
              this one published scale, states a warranty term, and discloses
              the wear in writing. If a device arrives below its stated grade,
              that is a mis-grade you can raise a refund request against.
            </p>
          </div>

          <Link
            to="/products"
            className="shrink-0 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98]"
          >
            Browse graded devices
          </Link>
        </div>
      </div>

      <ul className="grid gap-px bg-ink-200/70 md:grid-cols-2 xl:grid-cols-5">
        {CONDITION_GRADES.map((grade) => (
          <li key={grade.value} className="flex bg-white">
            <Link
              to={`/products?condition=${encodeURIComponent(grade.value)}`}
              className="group flex w-full flex-col gap-3 p-5 transition hover:bg-ink-50/70 focus:outline-none focus-visible:bg-ink-50 md:p-6"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-bold ring-1 ring-inset ${grade.badgeClass}`}
                >
                  {grade.short}
                </span>
                <span className="font-display text-[15px] font-semibold text-ink-900">
                  {grade.label}
                </span>
              </span>

              <span className="text-[13px] leading-relaxed text-ink-600">
                {grade.description}
              </span>

              <span className="mt-auto pt-1 text-[12px] font-semibold text-brand-600 transition group-hover:text-brand-700">
                See {grade.label} listings →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default GradingScale;
