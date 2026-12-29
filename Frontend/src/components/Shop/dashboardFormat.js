/**
 * Formatting helpers shared by the seller dashboard and the admin area.
 *
 * Kept in a plain module (no components) so dashboard screens can import them
 * without breaking fast refresh.
 */

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats any number-ish value as US currency, never throwing on junk. */
export const formatCurrency = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "$0.00";
  return currencyFormatter.format(amount);
};

/** `2026-01-04T…` / Date / undefined -> `Jan 4, 2026` or `—`. */
export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value.slice(0, 10) : "—";
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const STATUS_TONES = [
  { match: /refund success|succeed|success|delivered|paid/i, tone: "success" },
  { match: /processing refund|processingrefund|refund/i, tone: "danger" },
  { match: /cancel|fail|reject/i, tone: "danger" },
  { match: /processing|pending|transfer|transform/i, tone: "warning" },
  { match: /ship|on the way|receiv|recev/i, tone: "brand" },
];

/** Maps a free-text order/withdraw status onto a `Badge` tone. */
export const statusTone = (status) => {
  const value = String(status || "");
  const hit = STATUS_TONES.find((entry) => entry.match.test(value));
  return hit ? hit.tone : "neutral";
};
