import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AiOutlineShoppingCart } from "react-icons/ai";
import CountDown from "./CountDown.jsx";
import store from "../../redux/store.js";
import { addToCart } from "../../redux/actions/cart.js";
import { Badge } from "../ui/index.jsx";
import {
  batteryHealthPercent,
  conditionGrade,
  listingTypeMeta,
  requiresGrading,
  warrantyLabel,
} from "../../static/refurbished";
import {
  discountPercent,
  formatPrice,
  onImageError,
  productImage,
  safeSold,
  safeStock,
} from "../Route/storefront";

const EventCard = ({ data }) => {
  const { cartItems } = useSelector((state) => state.cart);

  if (!data) return null;

  const stock = safeStock(data.stock);
  const sold = safeSold(data.sold_out);
  const saving = discountPercent(data.originalPrice, data.discountPrice);
  // Absent on events created before grading existed, so every read is guarded.
  const grade = conditionGrade(data.condition);
  const listing = listingTypeMeta(data.listingType);
  const showNewChip = !requiresGrading(data.listingType || "new");
  const battery = batteryHealthPercent(data.batteryHealth);
  const warrantyMonths = Number(data.warrantyMonths);
  const hasWarranty = Number.isFinite(warrantyMonths) && warrantyMonths > 0;
  const name = typeof data.name === "string" ? data.name : "Event product";

  const addToCartHandler = () => {
    const alreadyInCart = cartItems && cartItems.find((item) => item._id === data._id);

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
    <article className="mb-6 overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card transition duration-300 hover:shadow-lift">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative flex items-center justify-center bg-ink-50 p-6 lg:p-10">
          <img
            src={productImage(data)}
            onError={onImageError}
            alt={name}
            loading="lazy"
            className="max-h-[280px] w-full object-contain"
          />
          {saving > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white shadow-soft">
              Save {saving}%
            </span>
          )}
        </div>

        <div className="flex flex-col justify-center p-6 lg:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone="brand">Limited-time event</Badge>
            {stock > 0 ? (
              <Badge tone="success">{stock} in stock</Badge>
            ) : (
              <Badge tone="danger">Sold out</Badge>
            )}
            {showNewChip && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${listing.badgeClass}`}
                title={listing.description}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${listing.dotClass}`} />
                {listing.label}
              </span>
            )}
            {grade && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${grade.badgeClass}`}
                title={grade.description}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${grade.dotClass}`} />
                {grade.label} ({grade.short})
              </span>
            )}
            {hasWarranty && (
              <Badge tone="neutral">{warrantyLabel(warrantyMonths)}</Badge>
            )}
            {battery !== null && (
              <Badge tone="neutral">Battery {battery}%</Badge>
            )}
          </div>

          <h2 className="font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl">
            {name}
          </h2>

          {data.description && (
            <p className="mt-2 line-clamp-2-safe text-sm leading-relaxed text-ink-500">
              {data.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold text-ink-900">
              {formatPrice(data.discountPrice ?? data.originalPrice)}
            </span>
            {saving > 0 && (
              <span className="text-[15px] font-medium text-ink-400 line-through">
                {formatPrice(data.originalPrice)}
              </span>
            )}
            <span className="ml-auto text-sm font-medium text-emerald-600">
              {sold} sold
            </span>
          </div>

          <div className="mt-5">
            <CountDown data={data} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/product/${data._id}?isEvents=true`}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-700 shadow-soft transition hover:border-ink-300 hover:bg-ink-50 active:scale-[0.98]"
            >
              See details
            </Link>
            <button
              type="button"
              onClick={addToCartHandler}
              disabled={stock < 1}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
            >
              Add to cart
              <AiOutlineShoppingCart aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
