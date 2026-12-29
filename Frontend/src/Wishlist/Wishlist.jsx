import React, { useCallback, useMemo } from "react";
import { RxCross1 } from "react-icons/rx";
import { IoHeartOutline } from "react-icons/io5";
import { BiCartAdd } from "react-icons/bi";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import store from "../redux/store";
import { removeFromWishlist } from "../redux/actions/wishlist";
import { addToCart } from "../redux/actions/cart";
import {
  formatPrice,
  onImageError,
  productImage,
  safeStock,
  useDialogBehavior,
} from "../components/Route/storefront";

/**
 * Wishlist slide-over — same accessible dialog treatment as the cart.
 * The `setShowWishList` prop name is fixed by Header.
 */
const Wishlist = ({ setShowWishList }) => {
  const { wishlist } = useSelector((state) => state.wishlist);
  const items = useMemo(
    () => (Array.isArray(wishlist) ? wishlist.filter(Boolean) : []),
    [wishlist],
  );

  const close = useCallback(() => setShowWishList(false), [setShowWishList]);
  const panelRef = useDialogBehavior(close);

  const removefromWishlistHandler = (data) => {
    store.dispatch(removeFromWishlist(data));
    toast.success("Removed from wishlist");
  };

  const addtoCartHandler = (data) => {
    if (safeStock(data?.stock) < 1) {
      toast.error("This product is out of stock");
      return;
    }
    store.dispatch(addToCart({ ...data, qty: 1 }));
    toast.success("Item added to cart");
    close();
  };

  return (
    <div className="fixed inset-0 z-[120]">
      <button
        type="button"
        aria-label="Close wishlist"
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default bg-ink-900/50 backdrop-blur-[2px] animate-fade-in"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-float outline-none animate-slide-in-right"
      >
        <header className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-[17px] font-semibold text-ink-900">
            <IoHeartOutline size={22} aria-hidden="true" />
            Wishlist
            <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-xs font-semibold text-accent-600">
              {items.length}
            </span>
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition hover:bg-ink-100 hover:text-ink-800"
          >
            <RxCross1 size={18} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
              <IoHeartOutline size={28} aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900">
              Nothing saved yet
            </h3>
            <p className="mt-1.5 text-sm text-ink-500">
              Tap the heart on any product to keep it here for later.
            </p>
            <Link
              to="/products"
              onClick={close}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700"
            >
              Discover products
            </Link>
          </div>
        ) : (
          <ul className="flex-1 overflow-y-auto">
            {items.map((item) => (
              <WishlistSingle
                key={item._id}
                data={item}
                removefromWishlistHandler={removefromWishlistHandler}
                addtoCartHandler={addtoCartHandler}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const WishlistSingle = ({ data, removefromWishlistHandler, addtoCartHandler }) => {
  const name = typeof data?.name === "string" ? data.name : "Product";
  const stock = safeStock(data?.stock);

  return (
    <li className="flex items-center gap-3 border-b border-ink-200/70 p-4">
      <button
        type="button"
        onClick={() => removefromWishlistHandler(data)}
        aria-label={`Remove ${name} from wishlist`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
      >
        <RxCross1 size={15} />
      </button>

      <Link to={`/product/${data?._id}`} className="shrink-0">
        <img
          src={productImage(data)}
          onError={onImageError}
          alt={name}
          className="h-[64px] w-[64px] rounded-xl border border-ink-200/70 bg-ink-50 object-contain p-1"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2-safe text-sm font-semibold text-ink-900">
          {name}
        </h3>
        <p className="mt-0.5 text-sm font-semibold text-ink-700">
          {formatPrice(data?.discountPrice ?? data?.originalPrice)}
        </p>
        {stock < 1 && (
          <p className="text-xs font-medium text-rose-600">Out of stock</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => addtoCartHandler(data)}
        disabled={stock < 1}
        aria-label={`Add ${name} to cart`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-brand-600 transition hover:bg-brand-50 disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <BiCartAdd size={20} />
      </button>
    </li>
  );
};

export default Wishlist;
