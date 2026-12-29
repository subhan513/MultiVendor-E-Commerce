/**
 * Condition grading for refurbished devices.
 *
 * Why this module exists
 * ----------------------
 * On a used-goods marketplace the buyer cannot inspect the device, so a
 * listing price alone carries no information about quality. That is the
 * classic "market for lemons" problem (Akerlof, 1970): buyers discount every
 * listing to the average, honest sellers stop listing, and quality falls.
 *
 * A seller star-rating does not fix it on its own — Ghose (2009) found
 * adverse selection persisting in used-electronics markets that already had
 * feedback systems, and recommended structured product diagnostics instead.
 * So condition here is a fixed, platform-defined vocabulary rather than free
 * text: every seller grades against the same published scale, which makes two
 * listings comparable and makes a false grade a breach the buyer can point at
 * when opening a refund.
 *
 * Grades are ordered best-first. `value` is what the API stores, `short` is
 * the compact badge label — A to E, the scale the project is documented and
 * presented against — and `description` is the published definition shown to
 * both the seller (when grading) and the buyer (when deciding).
 *
 * `value` is deliberately not the letter. The letters are presentation; the
 * stored vocabulary is words, so a grade already saved against a listing keeps
 * its meaning if the badge scheme is ever relabelled again.
 */

export const CONDITION_GRADES = [
  {
    value: "like-new",
    label: "Like New",
    short: "A",
    description:
      "No visible marks under close inspection. Indistinguishable from a new unit. Supplied in retail-equivalent packaging with original accessories.",
    /* Tailwind utility groups, so every badge in the app looks identical. */
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
  },
  {
    value: "excellent",
    label: "Excellent",
    short: "B",
    description:
      "Minor signs of use visible only on close inspection. Screen and body free of dents. Fully functional with all features tested.",
    badgeClass: "bg-teal-50 text-teal-700 ring-teal-600/20",
    dotClass: "bg-teal-500",
    barClass: "bg-teal-500",
  },
  {
    value: "good",
    label: "Good",
    short: "C",
    description:
      "Light scratches or scuffs visible at arm's length. No cracks. Fully functional with all features tested.",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
  },
  {
    value: "fair",
    label: "Fair",
    short: "D",
    description:
      "Noticeable cosmetic wear such as deeper scratches, scuffs or small dents. Fully functional, with the wear disclosed in the seller's notes.",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
  },
  {
    value: "for-parts",
    label: "For Parts",
    short: "E",
    description:
      "Sold as-is for repair or spares. Not guaranteed to power on. The specific fault must be stated in the seller's notes.",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dotClass: "bg-rose-500",
    barClass: "bg-rose-500",
  },
];

/** Lookup by stored value. Returns `null` for anything unrecognised. */
export const conditionGrade = (value) =>
  CONDITION_GRADES.find((grade) => grade.value === value) || null;

/**
 * Label for a listing's grade, safe for products created before grading
 * existed (those have no `condition` at all).
 */
export const conditionLabel = (value) =>
  conditionGrade(value)?.label ?? "Not graded";

/** Grade values, best-first — used to order and validate filter options. */
export const CONDITION_VALUES = CONDITION_GRADES.map((grade) => grade.value);

/** Warranty terms a seller may commit to, in months. */
export const WARRANTY_OPTIONS = [
  { value: "0", label: "No warranty (as-is)" },
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months" },
  { value: "24", label: "24 months" },
];

/** "12-month warranty" / "No warranty", never "0 months". */
export const warrantyLabel = (months) => {
  const value = Number(months);
  if (!Number.isFinite(value) || value <= 0) return "No warranty";
  return `${Math.round(value)}-month warranty`;
};

/** Battery health as a whole percent, or `null` when not reported. */
export const batteryHealthPercent = (value) => {
  const health = Number(value);
  if (!Number.isFinite(health) || health <= 0) return null;
  return Math.min(100, Math.round(health));
};

/**
 * Serial / IMEI shown partially. Sellers need to record it for traceability,
 * but a full serial on a public page is an identifier worth not publishing.
 */
export const maskedSerial = (serial) => {
  const value = String(serial ?? "").trim();
  if (!value) return null;
  if (value.length <= 4) return `••••${value}`;
  return `••••${value.slice(-4)}`;
};

/** Device categories whose listings should report battery health. */
export const BATTERY_CATEGORIES = [
  "Smartphones",
  "Laptops",
  "Tablets",
  "Wearables",
];

export const expectsBatteryHealth = (category) =>
  BATTERY_CATEGORIES.includes(String(category ?? "").trim());

/* ------------------------------------------------- seller verification */

/**
 * Refurbisher verification states.
 *
 * Grading only carries weight if the person doing the grading has been
 * checked, so vetting sellers is the platform's own half of the bargain. A
 * shop starts `pending`: it may list, but it does not wear the badge until an
 * admin has reviewed it — which is what keeps the badge from being a mere
 * side effect of signing up.
 */
export const VERIFICATION_STATES = {
  verified: {
    // Sellers here carry mixed inventory, so the badge is about the shop
    // having been reviewed — not about it being a refurbisher. A clothing
    // seller wearing "Verified Refurbisher" would simply read as wrong.
    label: "Verified Seller",
    short: "Verified",
    description:
      "This shop has been reviewed and approved by our team before being allowed to carry the badge. Refurbishers are additionally checked against our grading standards.",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dotClass: "bg-emerald-500",
  },
  pending: {
    label: "Verification pending",
    short: "Pending",
    description:
      "This shop can list devices, but our team has not completed its review yet.",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dotClass: "bg-amber-500",
  },
  rejected: {
    label: "Not verified",
    short: "Not verified",
    description:
      "This shop did not meet our refurbisher standards at its last review.",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dotClass: "bg-rose-500",
  },
};

/** Verification state for a shop, defaulting to `pending` when absent. */
export const verificationState = (status) =>
  VERIFICATION_STATES[status] || VERIFICATION_STATES.pending;

export const isVerifiedRefurbisher = (status) => status === "verified";

/* ------------------------------------------------------ listing types */

/**
 * What kind of stock a listing is.
 *
 * Sellers here carry mixed inventory — a refurbisher's graded handset sits
 * beside another shop's brand-new goods. Condition grading is what a
 * *pre-owned* listing needs; there is no wear to disclose on new stock. So
 * the grade is required for `refurbished` and omitted for `new`, which keeps
 * the disclosure meaningful without locking anyone out of the marketplace.
 */
export const LISTING_TYPES = {
  refurbished: {
    value: "refurbished",
    label: "Refurbished",
    short: "Refurbished",
    description:
      "Pre-owned and professionally restored. Graded against the published condition scale, with the wear disclosed in writing.",
    badgeClass: "bg-brand-50 text-brand-700 ring-brand-600/20",
    dotClass: "bg-brand-600",
    requiresGrading: true,
  },
  new: {
    value: "new",
    label: "Brand new",
    short: "New",
    description:
      "Unused stock in its original packaging. No condition grade applies.",
    badgeClass: "bg-ink-100 text-ink-700 ring-ink-400/25",
    dotClass: "bg-ink-500",
    requiresGrading: false,
  },
};

/** Listing type for a product, defaulting to `new` when absent. */
export const listingTypeMeta = (value) =>
  LISTING_TYPES[value] || LISTING_TYPES.new;

/** True when this listing must carry a condition grade. */
export const requiresGrading = (listingType) => listingType === "refurbished";

/** Options for a listing-type select, refurbished first. */
export const LISTING_TYPE_OPTIONS = [
  LISTING_TYPES.refurbished,
  LISTING_TYPES.new,
].map(({ value, label }) => ({ value, label }));

/** Listing-type options for the storefront toolbar, with an "any". */
export const LISTING_TYPE_FILTER_OPTIONS = [
  { value: "", label: "New and refurbished" },
  { value: "refurbished", label: "Refurbished only" },
  { value: "new", label: "Brand new only" },
];

/* ------------------------------------------------- functional inspection */

/**
 * The functional tests a refurbisher confirms on a listing.
 *
 * A condition grade describes how a device *looks*; it says nothing about
 * whether the camera focuses or the battery holds charge. Those are exactly
 * the failures a photograph cannot show and a buyer cannot check before paying,
 * so leaving them to the seller's prose puts them back into the free text this
 * whole module exists to replace.
 *
 * Be clear about what this is: the **seller** states which tests they ran, not
 * the platform. ReCell does not take delivery of the device and cannot test it.
 * What the platform contributes is the fixed vocabulary, the requirement to
 * answer, and the fact that an unticked box is visible to the buyer — a seller
 * who skips the camera test cannot hide that they skipped it. Combined with
 * the refund route, a ticked box the device fails is something the seller is
 * answerable for.
 *
 * `appliesTo` holds department titles from `data.jsx`. An empty `appliesTo`
 * means the check is asked on every device.
 */
export const FUNCTIONAL_CHECKS = [
  { value: "powers-on", label: "Powers on and holds charge", appliesTo: [] },
  { value: "no-cracks", label: "No cracks in the screen or body", appliesTo: [] },
  { value: "charging", label: "Charging port and cable tested", appliesTo: [] },
  { value: "buttons", label: "All buttons and switches work", appliesTo: [] },
  { value: "audio", label: "Speakers and microphone work", appliesTo: [] },
  {
    value: "wireless",
    label: "Wi-Fi and Bluetooth connect",
    appliesTo: [
      "Smartphones",
      "Laptops",
      "Tablets",
      "Desktops & Monitors",
      "Gaming Consoles",
      "Wearables",
    ],
  },
  {
    value: "touchscreen",
    label: "Touchscreen responds across the display",
    appliesTo: ["Smartphones", "Tablets", "Wearables"],
  },
  {
    value: "cameras",
    label: "Front and rear cameras work",
    appliesTo: ["Smartphones", "Tablets"],
  },
  {
    value: "biometrics",
    label: "Fingerprint or face unlock works",
    appliesTo: ["Smartphones", "Tablets", "Laptops"],
  },
  {
    value: "cellular",
    label: "SIM and mobile network tested",
    appliesTo: ["Smartphones", "Tablets"],
  },
  {
    value: "original-display",
    label: "Display is original, never replaced",
    appliesTo: ["Smartphones", "Tablets"],
  },
  {
    value: "keyboard",
    label: "Keyboard and trackpad work",
    appliesTo: ["Laptops"],
  },
  {
    value: "webcam",
    label: "Webcam works",
    appliesTo: ["Laptops", "Desktops & Monitors"],
  },
  {
    value: "ports",
    label: "All ports tested",
    appliesTo: ["Laptops", "Desktops & Monitors", "Gaming Consoles"],
  },
  {
    value: "thermals",
    label: "Fans cleaned and thermals checked",
    appliesTo: ["Laptops", "Desktops & Monitors", "Gaming Consoles"],
  },
  {
    value: "disc-drive",
    label: "Disc drive reads reliably",
    appliesTo: ["Gaming Consoles"],
  },
  {
    value: "video-out",
    label: "Video output confirmed",
    appliesTo: ["Gaming Consoles", "Desktops & Monitors"],
  },
  {
    value: "shutter",
    label: "Shutter count checked and stated",
    appliesTo: ["Cameras"],
  },
  {
    value: "optics",
    label: "Lens clear of fungus, haze and scratches",
    appliesTo: ["Cameras"],
  },
  {
    value: "autofocus",
    label: "Autofocus and stabilisation work",
    appliesTo: ["Cameras"],
  },
  {
    value: "factory-reset",
    label: "Factory reset, no previous account signed in",
    appliesTo: [],
  },
];

/** Every check value the API will accept. */
export const FUNCTIONAL_CHECK_VALUES = FUNCTIONAL_CHECKS.map((c) => c.value);

const CHECK_BY_VALUE = new Map(FUNCTIONAL_CHECKS.map((c) => [c.value, c]));

/** The published label for a stored check value. */
export const functionalCheckLabel = (value) =>
  CHECK_BY_VALUE.get(value)?.label || value;

/**
 * The checks worth asking about for a department. Unknown or absent categories
 * fall back to the universal ones, so the form never shows a camera test on
 * something that has no lens.
 */
export const functionalChecksFor = (category) => {
  const name = String(category ?? "").trim();
  return FUNCTIONAL_CHECKS.filter(
    (check) => check.appliesTo.length === 0 || check.appliesTo.includes(name),
  );
};
