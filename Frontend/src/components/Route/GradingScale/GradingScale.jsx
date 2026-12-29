import React from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import { cx } from "../../ui/index.jsx";
import { CONDITION_GRADES, LISTING_TYPES } from "../../../static/refurbished";

/**
 * The marketplace's published condition scale, stated on the home page.
 *
 * This is the section the whole storefront turns on, so it is the one band on
 * the page that is deliberately tinted and full-bleed rather than another white
 * card: it should read as a feature, not as a third product shelf.
 *
 * Why it exists at all: a buyer cannot inspect a used device before paying, so
 * without a published, shared vocabulary every listing is a gamble and buyers
 * rationally discount all of them — the "market for lemons" outcome. Printing
 * the scale publicly is what turns a seller's one-word grade into a claim they
 * can be held to, and what makes two listings from two different sellers
 * comparable at all.
 *
 * Scope matters as much as the promise. Shops here carry mixed inventory, so
 * the scale is stated as governing *refurbished* listings. Brand-new stock has
 * no wear to disclose and carries no grade, and saying that plainly is more
 * credible than claiming the scale covers things it does not.
 *
 * Rendered from `CONDITION_GRADES` and `LISTING_TYPES`, the same sources the
 * seller grades against and the product page reports from, so the published
 * promise and the enforced vocabulary can never drift apart.
 */
const GradingScale = () => (
  <section
    className="border-y border-ink-200/70 bg-gradient-to-b from-brand-50 via-brand-50/40 to-ink-50"
    id="grading-scale"
    aria-labelledby="grading-scale-heading"
  >
    <div className={`${styles.section} py-14 md:py-20`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700 ring-1 ring-brand-600/15">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-brand-600"
            />
            The condition scale
          </p>
          <h2
            id="grading-scale-heading"
            className="font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-[32px] md:leading-[1.15]"
          >
            How we grade a used device
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600 md:text-base">
            You cannot hold a device before you buy it, so guessing from photos
            is not good enough. Every refurbished listing on ReCell is graded
            against this one published scale, states a warranty term, and
            discloses the wear in writing. If a device arrives below its stated
            grade, that is a mis-grade you can raise a refund request against.
          </p>
          <p className="mt-2.5 text-[13px] leading-relaxed text-ink-500">
            Our shops also stock brand-new goods. Those are labelled
            “{LISTING_TYPES.new.label}” and carry no grade, because unused stock
            in its original packaging has no wear to disclose.
          </p>
        </div>

        <Link
          to="/products?type=refurbished"
          className="shrink-0 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98]"
        >
          Browse graded devices
        </Link>
      </div>

      {/* One row of five on a wide screen, two columns on a tablet, stacked on
          a phone — the hairline gaps come from the parent's background showing
          through a 1px grid gap, so the band reads as a single object. */}
      <ul className="mt-9 grid gap-px overflow-hidden rounded-3xl bg-ink-200/70 shadow-card ring-1 ring-ink-200/70 sm:grid-cols-2 xl:grid-cols-5">
        {CONDITION_GRADES.map((grade, index) => (
          <li
            key={grade.value}
            className={cx(
              "flex bg-white",
              /* In the two-column layout an odd-length scale would leave the
                 final cell empty, and the grid gap's background would show
                 through as a grey block. Let the last card span the row. */
              index === CONDITION_GRADES.length - 1 &&
                CONDITION_GRADES.length % 2 === 1 &&
                "sm:col-span-2 xl:col-span-1",
            )}
          >
            <Link
              to={`/products?condition=${encodeURIComponent(grade.value)}`}
              className="group flex w-full flex-col gap-3 p-5 transition hover:bg-brand-50/40 md:p-6"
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

              <span className="mt-auto flex items-center gap-1.5 pt-1 text-[12px] font-semibold text-brand-600 transition group-hover:text-brand-700">
                See {grade.label} listings
                <span
                  aria-hidden="true"
                  className="transition duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default GradingScale;
