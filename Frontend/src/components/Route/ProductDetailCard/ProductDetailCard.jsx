import React, { useCallback, useMemo, useState } from "react";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineSafetyCertificate,
  AiOutlineShoppingCart,
  AiOutlineThunderbolt,
} from "react-icons/ai";
import { HiOutlineMinus, HiPlus } from "react-icons/hi";
import { RxCross1 } from "react-icons/rx";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import store from "../../../redux/store";
import { addToCart } from "../../../redux/actions/cart";
import {
  addtoWishlist,
  removeFromWishlist,
} from "../../../redux/actions/wishlist";
import Ratings from "../../ProductDetails/Ratings.jsx";
import { Badge, cx } from "../../ui/index.jsx";
import {
  batteryHealthPercent,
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
  useDialogBehavior,
} from "../storefront";

/**
 * Quick-view dialog opened from a product card.
 *
 * `setopen` is kept as the prop name because ProductCard passes it by that
 * name.
 */
const ProductDetailCard = ({ setopen, data }) => {
  const { cartItems } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const [count, setCount] = useState(1);

  const close = useCallback(() => setopen(false), [setopen]);
  const panelRef = useDialogBehavior(close);

  const productId = data?._id;
  const click = useMemo(
    () =>
      Boolean(wishlist && productId && wishlist.find((i) => i._id === productId)),
    [wishlist, productId],
  );

  if (!data) return null;

  const name = typeof data.name === "string" ? data.name : "Product";
  const stock = safeStock(data.stock);
  const saving = discountPercent(data.originalPrice, data.discountPrice);
  const maxQty = stock > 0 ? stock : 1;

  // Refurbished disclosure, condensed for the quick view. Every field is
  // optional on the API shape, so each one guards itself.
  const grade = conditionGrade(data.condition);
  const listing = listingTypeMeta(data.listingType);
  const showNewChip = !requiresGrading(data.listingType || "new");
  const warrantyMonths = Number(data.warrantyMonths);
  const hasWarranty = Number.isFinite(warrantyMonths) && warrantyMonths > 0;
  const battery = batteryHealthPercent(data.batteryHealth);

  const decrementCount = () => setCount((current) => Math.max(1, current - 1));
  const incrementCount = () =>
    setCount((current) => {
      if (current >= maxQty) {
        toast.error(`Only ${maxQty} left in stock`);
        return current;
      }
      return current + 1;
    });

  const addToCartHandler = () => {
    if (cartItems && cartItems.find((i) => i._id === productId)) {
      toast.error("This item is already in your cart");
      return;
    }
    if (stock < count) {
      toast.error("Not enough stock for that quantity");
      return;
    }
    store.dispatch(addToCart({ ...data, qty: count }));
    toast.success("Item added to cart");
    close();
  };

  const toggleWishlist = () => {
    if (click) store.dispatch(removeFromWishlist(data));
    else store.dispatch(addtoWishlist(data));
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close quick view"
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default bg-ink-900/50 backdrop-blur-sm animate-fade-in"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${name}`}
        tabIndex={-1}
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-float outline-none animate-scale-in"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-ink-500 shadow-soft transition hover:bg-ink-100 hover:text-ink-800"
        >
          <RxCross1 size={17} />
        </button>

        <div className="grid gap-6 p-5 md:grid-cols-2 md:p-6">
          <div>
            <div className="relative flex aspect-square items-center justify-center rounded-2xl border border-ink-200/70 bg-ink-50 p-6">
              <img
                src={productImage(data)}
                onError={onImageError}
                alt={name}
                className="max-h-full w-full object-contain"
              />
              {saving > 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-accent-500 px-2.5 py-1 text-[11px] font-bold text-white">
                  -{saving}%
                </span>
              )}
            </div>

            {data?.shop?._id && (
              <Link
                to={`/shop/preview/${data.shop._id}`}
                onClick={close}
                className="mt-4 flex items-center gap-3 rounded-xl border border-ink-200/70 p-3 transition hover:border-brand-300 hover:bg-brand-50"
              >
                <img
                  src={data.shop?.avatar?.url || productImage(data)}
                  onError={onImageError}
                  alt={`${data.shop?.name || "Shop"} logo`}
                  className="h-11 w-11 rounded-full border border-ink-200 object-cover"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink-900">
                    {data.shop?.name || "Shop"}
                  </span>
                  <span className="block text-xs text-ink-500">
                    View store · {safeSold(data.sold_out)} sold
                  </span>
                </span>
              </Link>
            )}
          </div>

          <div className="flex flex-col">
            <h2 className="pr-10 font-display text-xl font-semibold tracking-tight text-ink-900">
              {name}
            </h2>

            <div className="mt-2 flex items-center gap-2">
              <Ratings rating={safeRating(data.ratings)} size={16} />
              <span className="text-xs text-ink-500">
                {safeRating(data.ratings).toFixed(1)} / 5
              </span>
            </div>

            {/* Compact condition + warranty row. The full condition report
                lives on the product page; this is the at-a-glance version. */}
            {(grade || showNewChip || hasWarranty || battery !== null) && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {showNewChip && (
                  <span
                    title={listing.description}
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
                      listing.badgeClass,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cx(
                        "h-1.5 w-1.5 rounded-full",
                        listing.dotClass,
                      )}
                    />
                    {listing.label}
                  </span>
                )}

                {grade && (
                  <span
                    title={grade.description}
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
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

                <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600">
                  <AiOutlineSafetyCertificate size={13} aria-hidden="true" />
                  {warrantyLabel(data.warrantyMonths)}
                </span>

                {battery !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600">
                    <AiOutlineThunderbolt size={13} aria-hidden="true" />
                    Battery {battery}%
                  </span>
                )}
              </div>
            )}

            {data.description && (
              <p className="mt-3 max-h-32 overflow-y-auto text-sm leading-relaxed text-ink-500">
                {data.description}
              </p>
            )}

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-2xl font-bold text-ink-900">
                {formatPrice(data.discountPrice ?? data.originalPrice)}
              </span>
              {saving > 0 && (
                <span className="text-[15px] text-ink-400 line-through">
                  {formatPrice(data.originalPrice)}
                </span>
              )}
            </div>

            <div className="mt-3">
              {stock > 0 ? (
                <Badge tone="success">{stock} in stock</Badge>
              ) : (
                <Badge tone="danger">Out of stock</Badge>
              )}
            </div>

            <div className="mt-auto pt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center rounded-xl border border-ink-200">
                  <button
                    type="button"
                    onClick={decrementCount}
                    disabled={count <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center rounded-l-xl text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <HiOutlineMinus size={15} />
                  </button>
                  <span
                    className="w-10 text-center text-sm font-semibold tabular-nums text-ink-900"
                    aria-live="polite"
                  >
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={incrementCount}
                    disabled={count >= maxQty}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center rounded-r-xl text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <HiPlus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleWishlist}
                  aria-pressed={click}
                  aria-label={click ? "Remove from wishlist" : "Add to wishlist"}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200 text-ink-600 transition hover:border-accent-400 hover:text-accent-500"
                >
                  {click ? (
                    <AiFillHeart size={20} className="text-accent-500" />
                  ) : (
                    <AiOutlineHeart size={20} />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={addToCartHandler}
                disabled={stock < 1}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-[15px] font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
              >
                Add to cart
                <AiOutlineShoppingCart size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailCard;
