/**
 * Storefront helpers shared by the customer-facing components.
 *
 * Everything here is defensive on purpose: products come straight from the API
 * and may be missing images, prices or ratings. Reading `product.images[0].url`
 * directly crashes the whole grid for one bad record, so every accessor below
 * returns a usable fallback instead.
 */
import { useEffect, useRef, useState } from "react";
import {
  CONDITION_GRADES,
  CONDITION_VALUES,
  LISTING_TYPE_FILTER_OPTIONS,
} from "../../static/refurbished";
import { categoriesData } from "../../static/data";

export { LISTING_TYPE_FILTER_OPTIONS };

/* --------------------------------------------------------- catalogue scope */

/**
 * This marketplace carries one thing: refurbished consumer electronics.
 * `categoriesData` is the current catalogue, so a product filed under anything
 * else is either a listing from a department no longer carried, or stock that
 * does not belong on an electronics marketplace at all.
 *
 * Only the second kind is hidden. The first kind is still an electronics
 * listing a seller made in good faith, and dropping it because the taxonomy was
 * renamed underneath them would erase their work silently — which is why the
 * retired *device* names below still count as in-catalogue. Such a product
 * shows on the storefront under the category its seller actually chose; it just
 * will not match one of the current department filters until the seller
 * re-saves it. That is visible and fixable, rather than invisible.
 *
 * Non-device departments are not listed here on purpose: clothing, cosmetics
 * and pet supplies have no place on a refurbished-electronics storefront, and
 * no condition grade can be meaningfully applied to them. They stay visible in
 * the seller's own dashboard, so the seller can re-file or remove them. Hiding
 * is a display decision, not a data change, which is why this lives in the
 * storefront helpers and not in the reducer.
 */
const normalise = (value) => String(value ?? "").trim().toLowerCase();

/**
 * Device departments this storefront used to carry, kept so listings made
 * before the catalogue was narrowed are not dropped. Taken from the retired
 * `categoriesData`, electronics entries only.
 */
const RETIRED_DEVICE_CATEGORIES = [
  "Computers and Laptops",
  "Mobile and Tablets",
  "Music and Gaming",
  "Accesories",
];

const CATALOGUE_CATEGORIES = new Set(
  [
    ...categoriesData.map((department) => department.title),
    ...RETIRED_DEVICE_CATEGORIES,
  ].map(normalise),
);

/** True when a product is filed under a department this marketplace carries. */
export const inCatalogue = (product) =>
  CATALOGUE_CATEGORIES.has(normalise(product?.category));

/** Drops anything outside the catalogue. Never mutates the redux-owned array. */
export const catalogueProducts = (products) =>
  (Array.isArray(products) ? products : []).filter(
    (product) => product && inCatalogue(product),
  );

/* ----------------------------------------------------------- currency */

/** Formats a number as the app's currency ($). Never returns "NaN". */
export const formatPrice = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "$0";
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

/* -------------------------------------------------------------- images */

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img"><rect width="480" height="480" fill="#f1f5f9"/><circle cx="186" cy="178" r="30" fill="#cbd5e1"/><path d="M96 330l96-104 72 78 56-58 64 84z" fill="#cbd5e1"/></svg>`;

/** Inline SVG placeholder — no network request, never 404s. */
export const PLACEHOLDER_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  PLACEHOLDER_SVG,
)}`;

/** Every usable image on a product, newest API shape only (`images[]`). */
export const productImages = (product) =>
  Array.isArray(product?.images)
    ? product.images.filter((image) => typeof image?.url === "string" && image.url)
    : [];

/** First product image, or the inline placeholder. */
export const productImage = (product) =>
  productImages(product)[0]?.url || PLACEHOLDER_IMAGE;

/** Swaps a broken remote image for the placeholder exactly once. */
export const onImageError = (event) => {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "true";
  img.src = PLACEHOLDER_IMAGE;
};

/* ------------------------------------------------------ derived values */

/** Rating clamped to 0–5, 0 when absent or not a number. */
export const safeRating = (value) => {
  const rating = Number(value);
  if (!Number.isFinite(rating)) return 0;
  return Math.min(5, Math.max(0, rating));
};

/** Stock as a non-negative integer. */
export const safeStock = (value) => {
  const stock = Number(value);
  if (!Number.isFinite(stock)) return 0;
  return Math.max(0, Math.floor(stock));
};

/** Units sold as a non-negative integer. */
export const safeSold = (value) => {
  const sold = Number(value);
  return Number.isFinite(sold) && sold > 0 ? Math.floor(sold) : 0;
};

/** Whole-percent discount, or 0 when there is no genuine markdown. */
export const discountPercent = (originalPrice, discountPrice) => {
  const original = Number(originalPrice);
  const discounted = Number(discountPrice);
  if (!Number.isFinite(original) || !Number.isFinite(discounted)) return 0;
  if (original <= 0 || discounted <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
};

/** Average of a review array, guarded against empty/odd data. */
export const averageReviewRating = (reviews) => {
  if (!Array.isArray(reviews) || reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + safeRating(review?.rating), 0);
  return total / reviews.length;
};

/* ------------------------------------------------------------- dialogs */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible slide-over / modal behaviour: body-scroll lock, initial focus,
 * a Tab focus trap and Escape-to-close. Returns the ref for the panel.
 *
 * `onClose` must be referentially stable (wrap it in `useCallback`).
 */
export const useDialogBehavior = (onClose) => {
  const panelRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusable = () =>
      panelRef.current
        ? Array.from(panelRef.current.querySelectorAll(FOCUSABLE)).filter(
            (el) => el.offsetParent !== null,
          )
        : [];

    const initial = focusable()[0];
    if (initial) initial.focus();
    else panelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [onClose]);

  return panelRef;
};

/* ----------------------------------------------------------------- time */

/**
 * A clock in state. Keeps impure `Date.now()` reads out of render so countdowns
 * and "is this event live" checks stay pure and predictable.
 */
export const useNow = (intervalMs = 1000, active = true) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs, active]);

  return now;
};

/* -------------------------------------------------- filtering / sorting */

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest arrivals" },
  { value: "best-selling", label: "Best selling" },
  { value: "discount", label: "Biggest discount" },
  { value: "condition", label: "Best condition first" },
  { value: "warranty", label: "Longest warranty" },
];

/** Condition options for the listing toolbar, best-first plus an "any". */
export const CONDITION_FILTER_OPTIONS = [
  { value: "", label: "Any condition" },
  ...CONDITION_GRADES.map((grade) => ({
    value: grade.value,
    label: `${grade.label} (${grade.short})`,
  })),
];

/** Position of a grade on the published scale; unknown grades sort last. */
const conditionRank = (product) => {
  const index = CONDITION_VALUES.indexOf(product?.condition);
  return index === -1 ? CONDITION_VALUES.length : index;
};

const warrantyOf = (product) => {
  const months = Number(product?.warrantyMonths);
  return Number.isFinite(months) && months > 0 ? months : 0;
};

const priceOf = (product) =>
  Number(product?.discountPrice ?? product?.originalPrice) || 0;

/**
 * Filters and sorts a product list. Pure, and never mutates the redux-owned
 * array, so every listing page behaves the same way.
 */
export const applyProductFilters = (
  products,
  { search, category, sort, condition, warrantyOnly, listingType },
) => {
  let list = catalogueProducts(products);

  if (category) {
    const needle = normalise(category);
    list = list.filter((item) => normalise(item?.category) === needle);
  }

  // Condition and warranty are the two disclosures a refurbished buyer
  // actually shops on, so they filter alongside category rather than being
  // buried in the product page.
  // Listings default to `new` server-side, so an absent value is "new" here
  // too — otherwise filtering for brand-new stock would hide every product
  // created before listing types existed.
  if (listingType) {
    list = list.filter(
      (item) => (item?.listingType || "new") === listingType,
    );
  }

  if (condition) {
    list = list.filter((item) => item?.condition === condition);
  }

  if (warrantyOnly) {
    list = list.filter((item) => warrantyOf(item) > 0);
  }

  if (search?.trim()) {
    const needle = search.trim().toLowerCase();
    list = list.filter((item) => {
      const haystack = [
        item?.name,
        item?.category,
        item?.shop?.name,
        item?.tags,
      ]
        .filter((value) => typeof value === "string")
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }

  const sorted = [...list];

  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => priceOf(a) - priceOf(b));
      break;
    case "price-desc":
      sorted.sort((a, b) => priceOf(b) - priceOf(a));
      break;
    case "rating":
      sorted.sort((a, b) => safeRating(b?.ratings) - safeRating(a?.ratings));
      break;
    case "newest":
      sorted.sort(
        (a, b) =>
          new Date(b?.createdAt ?? 0).getTime() -
          new Date(a?.createdAt ?? 0).getTime(),
      );
      break;
    case "best-selling":
      sorted.sort((a, b) => safeSold(b?.sold_out) - safeSold(a?.sold_out));
      break;
    case "discount":
      sorted.sort(
        (a, b) =>
          discountPercent(b?.originalPrice, b?.discountPrice) -
          discountPercent(a?.originalPrice, a?.discountPrice),
      );
      break;
    case "condition":
      sorted.sort((a, b) => conditionRank(a) - conditionRank(b));
      break;
    case "warranty":
      sorted.sort((a, b) => warrantyOf(b) - warrantyOf(a));
      break;
    default:
      break;
  }

  return sorted;
};
