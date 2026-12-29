/**
 * Narrows the shop object embedded in products and events to the fields a
 * shopper is allowed to see.
 *
 * Why this exists: a product document stores the seller's whole shop record
 * inline, captured at the moment the listing was created. `GET
 * /api/v2/product/getallproducts` needs no authentication — it is what fills
 * the home page — so every field in that copy was readable by anyone with the
 * URL: the seller's email address, phone number, postcode, current available
 * balance and full transaction history. On a multi-vendor marketplace that is
 * not only the owner's data, it is every seller's.
 *
 * `get-shop-info` was narrowed for the same reason. This closes the other way
 * in. It is applied on read rather than only on write because the documents
 * already in the database hold the full copy, so narrowing the write path
 * alone would leave the existing listings exposed and require a migration to
 * fix. Doing it on read means no migration and no window.
 *
 * The allow-list is deliberate: adding a field to the shop schema must not
 * silently publish it. Everything here is already shown on the shop's own
 * public page.
 */

/** The only shop fields that reach an unauthenticated caller. */
const PUBLIC_SHOP_KEYS = [
  "_id",
  "name",
  "description",
  "address",
  "avatar",
  "createdAt",
  "verificationStatus",
  "verifiedAt",
  "ratings",
];

/** A shop object reduced to its public fields. Returns undefined for nothing. */
const publicShop = (shop) => {
  if (!shop || typeof shop !== "object") return undefined;
  const safe = {};
  PUBLIC_SHOP_KEYS.forEach((key) => {
    if (shop[key] !== undefined) safe[key] = shop[key];
  });
  return safe;
};

/**
 * One product or event with its embedded shop narrowed.
 *
 * Mongoose documents have to be converted first: spreading one copies internal
 * state rather than the fields, so the result would carry the full shop
 * regardless.
 */
const withPublicShop = (doc) => {
  if (!doc) return doc;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  if (plain.shop) plain.shop = publicShop(plain.shop);
  return plain;
};

/** The array form, for the list endpoints. */
const withPublicShops = (docs) =>
  Array.isArray(docs) ? docs.map(withPublicShop) : [];

module.exports = {
  PUBLIC_SHOP_KEYS,
  publicShop,
  withPublicShop,
  withPublicShops,
};
