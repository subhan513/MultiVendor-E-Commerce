import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AiFillHeart,
  AiOutlineEye,
  AiOutlineHeart,
  AiOutlineSafetyCertificate,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import ProductDetailCard from "../ProductDetailCard/ProductDetailCard.jsx";
import store from "../../../redux/store.js";
import {
  addtoWishlist,
  removeFromWishlist,
} from "../../../redux/actions/wishlist.js";
import { addToCart } from "../../../redux/actions/cart.js";
import Ratings from "../../ProductDetails/Ratings.jsx";
import { cx } from "../../ui/index.jsx";
import {
  conditionGrade,
  listingTypeMeta,
  requiresGrading,
  warrantyLabel,
} from "../../../static/refurbished";
import {
  discountPercent,
  formatPrice,
  onImageError,
  productImage,
  safeRating,
  safeSold,
  safeStock,
} from "../storefront";

const ProductCard = ({ data, isEvent }) => {
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cartItems } = useSelector((state) => state.cart);
  const [open, setopen] = useState(false);

  const productId = data?._id;

  // Derived from redux, never mirrored into local state: the heart can't drift
  // out of sync with the wishlist that way.
  const click = useMemo(
    () =>
      Boolean(wishlist && productId && wishlist.find((i) => i._id === productId)),
    [wishlist, productId],
  );

  if (!data) return null;

  const name = typeof data.name === "string" ? data.name : "Unnamed product";
  const stock = safeStock(data.stock);
  const sold = safeSold(data.sold_out);
  const rating = safeRating(data.ratings);
  const reviewCount = Array.isArray(data.reviews) ? data.reviews.length : 0;
  const saving = discountPercent(data.originalPrice, data.discountPrice);

  // Refurbished disclosure. Both are absent on pre-grading listings, so each
  // is rendered only when the seller actually supplied it — an "ungraded" or
  // "no warranty" chip on a card is noise, not information.
  const grade = conditionGrade(data.condition);
  // Absent server-side means `new`, so mixed inventory still reads clearly:
  // a graded listing shows its grade, new stock says so outright.
  const listingType = data.listingType || "new";
  const listing = listingTypeMeta(listingType);
  const showNewChip = !requiresGrading(listingType);
  const warrantyMonths = Number(data.warrantyMonths);
  const hasWarranty = Number.isFinite(warrantyMonths) && warrantyMonths > 0;

  const detailHref = isEvent
    ? `/product/${productId}?isEvents=true`
    : `/product/${productId}`;

  const toggleWishlist = () => {
    if (click) {
      store.dispatch(removeFromWishlist(data));
      toast.success("Removed from wishlist");
    } else {
      store.dispatch(addtoWishlist(data));
      toast.success("Added to wishlist");
    }
  };

  const addToCartHandler = () => {
    const alreadyInCart =
      cartItems && cartItems.find((i) => i._id === productId);

    if (alreadyInCart) {
      toast.error("This item is already in your cart");
      return;
    }
    if (stock < 1) {
      toast.error("This product is out of stock");
      return;
    }

    store.dispatch(addToCart({ ...data, qty: 1 }));
    toast.success("Item added to cart");
  };

  return (
    <>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
        <div className="relative aspect-square overflow-hidden bg-ink-50">
          <Link to={detailHref} className="block h-full w-full" tabIndex={-1}>
            <img
              src={productImage(data)}
              onError={onImageError}
              alt={name}
              loading="lazy"
              className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105"
            />
          </Link>

          {saving > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-accent-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-soft">
              -{saving}%
            </span>
          )}
          {stock < 1 && (
            <span className="absolute left-3 bottom-3 rounded-full bg-ink-900/85 px-2.5 py-1 text-[11px] font-semibold text-white">
              Out of stock
            </span>
          )}

          {/* Quick actions — real buttons, revealed on hover/focus. */}
          <div className="absolute right-2.5 top-2.5 flex flex-col gap-2 opacity-0 transition duration-300 group-hover:opacity-100 focus-within:opacity-100 md:translate-x-2 md:group-hover:translate-x-0 md:focus-within:translate-x-0 max-md:opacity-100">
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={click ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
              aria-pressed={click}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-600 shadow-card transition hover:bg-accent-500 hover:text-white"
            >
              {click ? (
                <AiFillHeart size={18} className="text-accent-500 transition hover:text-white" />
              ) : (
                <AiOutlineHeart size={18} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setopen(true)}
              aria-label={`Quick view ${name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-600 shadow-card transition hover:bg-brand-600 hover:text-white"
            >
              <AiOutlineEye size={18} />
            </button>

            <button
              type="button"
              onClick={addToCartHandler}
              disabled={stock < 1}
              aria-label={`Add ${name} to cart`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-600 shadow-card transition hover:bg-brand-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-ink-600"
            >
              <AiOutlineShoppingCart size={18} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          {data?.shop?._id ? (
            <Link
              to={`/shop/preview/${data.shop._id}`}
              className="text-[12px] font-medium text-brand-600 transition hover:text-brand-700 hover:underline"
            >
              {data.shop?.name || "Shop"}
            </Link>
          ) : (
            <span className="text-[12px] font-medium text-ink-400">
              {data.shop?.name || "Marketplace seller"}
            </span>
          )}

          {/* Condition / warranty chips. Sits under the shop name rather than
              over the image so it never fights the discount badge (left-3
              top-3) or the hover quick actions (right-2.5 top-2.5). */}
          {(grade || showNewChip || hasWarranty) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {showNewChip && (
                <span
                  title={listing.description}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
                    listing.badgeClass,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cx("h-1.5 w-1.5 rounded-full", listing.dotClass)}
                  />
                  {listing.label}
                </span>
              )}

              {grade && (
                <span
                  title={grade.description}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
                    grade.badgeClass,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cx("h-1.5 w-1.5 rounded-full", grade.dotClass)}
                  />
                  <span className="sr-only">Condition: </span>
                  {grade.label}
                  <span className="font-bold opacity-60">{grade.short}</span>
                </span>
              )}

              {hasWarranty && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-600">
                  <AiOutlineSafetyCertificate size={12} aria-hidden="true" />
                  {warrantyLabel(warrantyMonths)}
                </span>
              )}
            </div>
          )}

          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink-900">
            <Link
              to={detailHref}
              className="line-clamp-2-safe transition hover:text-brand-700"
            >
              {name}
            </Link>
          </h3>

          <div className="mt-2 flex items-center gap-1.5">
            <Ratings rating={rating} size={15} />
            <span className="text-[12px] text-ink-500">
              {rating ? rating.toFixed(1) : "No ratings"}
              {reviewCount > 0 ? ` (${reviewCount})` : ""}
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-[18px] font-bold text-ink-900">
                {formatPrice(data.discountPrice ?? data.originalPrice)}
              </span>
              {saving > 0 && (
                <span className="text-[13px] font-medium text-ink-400 line-through">
                  {formatPrice(data.originalPrice)}
                </span>
              )}
            </div>
            <span className="shrink-0 text-[12px] font-medium text-emerald-600">
              {sold} sold
            </span>
          </div>
        </div>
      </article>

      {open && <ProductDetailCard setopen={setopen} data={data} />}
    </>
  );
};

export default ProductCard;
