import React from "react";
import { Link } from "react-router-dom";

/**
 * The marketplace's identity, in one place.
 *
 * A wordmark on its own says "a shop" and nothing else — a visitor landing on
 * the page cannot tell what is sold here until they scroll. The mark pairs a
 * device outline with the arc of a renewal arrow, which is the whole business
 * in one glyph: a handset that has come back round. The wordmark carries a
 * standing line under it so the category is stated, not implied.
 *
 * Header and footer both render from here so the mark can never drift apart
 * between them, which is what happened when each kept its own copy.
 */

/** The glyph: a handset inside the arc of a renewal arrow. */
export const BrandMark = ({ className = "h-9 w-9", title }) => (
  <span
    className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-soft ${className}`}
    aria-hidden={title ? undefined : "true"}
    role={title ? "img" : undefined}
    aria-label={title}
  >
    <svg
      viewBox="0 0 24 24"
      className="h-[62%] w-[62%]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* the handset */}
      <rect x="8.4" y="5.2" width="7.2" height="13.6" rx="1.9" />
      <path d="M10.9 7.4h2.2" />
      {/* the renewal arc, open at the top right so the arrow head reads */}
      <path d="M5.4 15.3A7.2 7.2 0 0 1 9.6 4.1" opacity="0.85" />
      <path d="M18.6 8.7a7.2 7.2 0 0 1-4.2 11.2" opacity="0.85" />
      <path d="M9.6 4.1 7.9 2.9M9.6 4.1 8.3 5.9" opacity="0.85" />
      <path d="M14.4 19.9l1.7 1.2M14.4 19.9l1.3-1.8" opacity="0.85" />
    </svg>
  </span>
);

/**
 * The full lockup. `tone` picks the palette for the surface it sits on, and
 * `standfirst` can be dropped where the line would crowd the layout, such as
 * the mobile bar.
 */
export const BrandLockup = ({
  to = "/",
  tone = "light",
  size = "md",
  standfirst = true,
  className = "",
}) => {
  const sizes = {
    sm: { mark: "h-8 w-8", word: "text-lg", line: "text-[9px]" },
    md: { mark: "h-9 w-9", word: "text-xl", line: "text-[9.5px]" },
    lg: { mark: "h-11 w-11", word: "text-2xl", line: "text-[10px]" },
  }[size];

  const word =
    tone === "dark" ? "text-white" : "text-gradient-brand";
  const line =
    tone === "dark" ? "text-white/55" : "text-ink-400";

  return (
    <Link
      to={to}
      aria-label="ReCell home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <BrandMark className={sizes.mark} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${sizes.word} ${word}`}
        >
          ReCell
        </span>
        {standfirst && (
          <span
            className={`mt-1 font-semibold uppercase tracking-[0.16em] ${sizes.line} ${line}`}
          >
            Certified refurbished
          </span>
        )}
      </span>
    </Link>
  );
};

export default BrandLockup;
