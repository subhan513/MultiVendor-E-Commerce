import React, { useCallback, useMemo } from "react";
import { RxCross1 } from "react-icons/rx";
import { IoBagHandleOutline } from "react-icons/io5";
import { HiOutlineMinus, HiPlus } from "react-icons/hi";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import store from "../redux/store";
import { addToCart, RemoveFromCart } from "../redux/actions/cart";
import {
  formatPrice,
  onImageError,
  productImage,
  safeStock,
  useDialogBehavior,
} from "../components/Route/storefront";

/**
 * Cart slide-over.
 *
 * Accessible dialog: backdrop, `role="dialog"` + `aria-modal`, Escape to
 * close, a Tab focus trap and a body-scroll lock (see `useDialogBehavior`).
 * The `setOpenCart` prop name is fixed by Header.
 */
const Cart = ({ setOpenCart }) => {
  const { cartItems } = useSelector((state) => state.cart);
  const items = useMemo(
    () => (Array.isArray(cartItems) ? cartItems.filter(Boolean) : []),
    [cartItems],
  );

  const close = useCallback(() => setOpenCart(false), [setOpenCart]);
  const panelRef = useDialogBehavior(close);

  const quantityChangeHandler = (data) => {
    store.dispatch(addToCart(data));
  };

  const subtotal = items.reduce((total, item) => {
    const price = Number(item?.discountPrice ?? item?.originalPrice) || 0;
    const qty = Number(item?.qty) || 1;
    return total + price * qty;
  }, 0);

  const itemCount = items.reduce(
    (total, item) => total + (Number(item?.qty) || 1),
    0,
  );

  return (
    <div className="fixed inset-0 z-[120]">
      <button
        type="button"
        aria-label="Close cart"
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default bg-ink-900/50 backdrop-blur-[2px] animate-fade-in"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-float outline-none animate-slide-in-right"
      >
        <header className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-[17px] font-semibold text-ink-900">
            <IoBagHandleOutline size={22} aria-hidden="true" />
            Your cart
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
              {itemCount}
            </span>
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition hover:bg-ink-100 hover:text-ink-800"
          >
            <RxCross1 size={18} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
              <IoBagHandleOutline size={28} aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900">
              Your cart is empty
            </h3>
            <p className="mt-1.5 text-sm text-ink-500">
              Browse the marketplace and add something you love.
            </p>
            <Link
              to="/products"
              onClick={close}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto">
              {items.map((item) => (
                <CartSingle
                  key={item._id}
                  data={item}
                  quantityChangeHandler={quantityChangeHandler}
                />
              ))}
            </ul>

            <footer className="border-t border-ink-200 px-5 py-4">
              <div className="mb-1 flex items-center justify-between text-sm text-ink-500">
                <span>Items</span>
                <span className="font-medium text-ink-700">{itemCount}</span>
              </div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-ink-600">Subtotal</span>
                <span className="font-display text-xl font-semibold text-ink-900">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mb-3 text-xs text-ink-400">
                Shipping and taxes are calculated at checkout.
              </p>
              <Link
                to="/checkout"
                onClick={close}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-brand-600 text-[15px] font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.99]"
              >
                Checkout · {formatPrice(subtotal)}
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};

const CartSingle = ({ data, quantityChangeHandler }) => {
  const stock = safeStock(data?.stock);
  const qty = Math.max(1, Number(data?.qty) || 1);
  const unitPrice = Number(data?.discountPrice ?? data?.originalPrice) || 0;
  const name = typeof data?.name === "string" ? data.name : "Product";

  const setQty = (next) => {
    if (next < 1) return;
    if (stock > 0 && next > stock) {
      toast.error(`Only ${stock} left in stock`);
      return;
    }
    quantityChangeHandler({ ...data, qty: next });
  };

  const removeFromCartHandler = () => {
    store.dispatch(RemoveFromCart(data));
    toast.success("Removed from cart");
  };

  return (
    <li className="flex items-start gap-3 border-b border-ink-200/70 p-4">
      <img
        src={productImage(data)}
        onError={onImageError}
        alt={name}
        className="h-[72px] w-[72px] shrink-0 rounded-xl border border-ink-200/70 bg-ink-50 object-contain p-1"
      />

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2-safe text-sm font-semibold text-ink-900">
          {name}
        </h3>
        <p className="mt-0.5 text-xs text-ink-500">
          {formatPrice(unitPrice)} each
        </p>

        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-ink-200">
            <button
              type="button"
              onClick={() => setQty(qty - 1)}
              disabled={qty <= 1}
              aria-label={`Decrease quantity of ${name}`}
              className="flex h-8 w-8 items-center justify-center rounded-l-lg text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <HiOutlineMinus size={14} />
            </button>
            <span
              className="w-8 text-center text-sm font-semibold tabular-nums text-ink-900"
              aria-live="polite"
            >
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              disabled={stock > 0 && qty >= stock}
              aria-label={`Increase quantity of ${name}`}
              className="flex h-8 w-8 items-center justify-center rounded-r-lg text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <HiPlus size={14} />
            </button>
          </div>

          <span className="ml-auto font-semibold text-ink-900">
            {formatPrice(unitPrice * qty)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={removeFromCartHandler}
        aria-label={`Remove ${name} from cart`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
      >
        <RxCross1 size={15} />
      </button>
    </li>
  );
};

export default Cart;
