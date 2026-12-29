import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { HiOutlineMinus, HiPlus } from "react-icons/hi";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import axios from "axios";
import styles from "../../styles/styles";
import Ratings from "./Ratings.jsx";
import { server } from "../../server";
import store from "../../redux/store";
import { getAllProductsShop } from "../../redux/actions/product";
import { addtoWishlist, removeFromWishlist } from "../../redux/actions/wishlist";
import { addToCart } from "../../redux/actions/cart";
import { getApiErrorMessage } from "../../utils/apiError";
import { Badge, Button, EmptyState } from "../ui/index.jsx";
import {
  averageReviewRating,
  discountPercent,
  formatPrice,
  onImageError,
  productImage,
  productImages,
  safeRating,
  safeSold,
  safeStock,
} from "../Route/storefront";

const ProductDetails = ({ data }) => {
  const [select, setSelect] = useState(0);
  const [count, setcount] = useState(1);
  const [messaging, setMessaging] = useState(false);
  const navigate = useNavigate();
  const { products } = useSelector((state) => state.product);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cartItems } = useSelector((state) => state.cart);
  const { user, isAuthenticated } = useSelector((state) => state.user);

  const shopId = data?.shop?._id;
  const productId = data?._id;

  useEffect(() => {
    if (shopId) store.dispatch(getAllProductsShop(shopId));
  }, [shopId]);

  // A different product may have fewer images than the previously selected index.
  useEffect(() => {
    setSelect(0);
    setcount(1);
  }, [productId]);

  const click = useMemo(
    () =>
      Boolean(wishlist && productId && wishlist.find((i) => i._id === productId)),
    [wishlist, productId],
  );

  const shopStats = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    const reviews = list.flatMap((product) =>
      Array.isArray(product?.reviews) ? product.reviews : [],
    );
    return {
      totalProducts: list.length,
      totalReviews: reviews.length,
      avgRating: averageReviewRating(reviews),
    };
  }, [products]);

  if (!data) return null;

  const images = productImages(data);
  const activeImage = images[select]?.url || productImage(data);
  const name = typeof data.name === "string" ? data.name : "Product";
  const stock = safeStock(data.stock);
  const saving = discountPercent(data.originalPrice, data.discountPrice);
  const maxQty = stock > 0 ? stock : 1;

  const decrementCount = () => setcount((current) => Math.max(1, current - 1));
  const incrementCount = () =>
    setcount((current) => {
      if (current >= maxQty) {
        toast.error(`Only ${maxQty} available`);
        return current;
      }
      return current + 1;
    });

  const handleMessageSubmit = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to message this seller");
      navigate("/login");
      return;
    }
    if (!shopId || !user?._id) {
      toast.error("This seller cannot be reached right now");
      return;
    }

    setMessaging(true);
    try {
      const res = await axios.post(
        `${server}/conversation/create-new-conversation`,
        {
          groupTitle: `${productId}${user._id}`,
          userId: user._id,
          sellerId: shopId,
        },
      );
      navigate(`/inbox?${res.data.conversation._id}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not start the conversation."));
    } finally {
      setMessaging(false);
    }
  };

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
  };

  return (
    <div className={`${styles.section} py-8`}>
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-ink-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="transition hover:text-brand-600">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/products" className="transition hover:text-brand-600">
              Products
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="truncate font-medium text-ink-700">{name}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-8 shadow-card">
            <img
              src={activeImage}
              onError={onImageError}
              alt={`${name} — view ${select + 1}`}
              className="h-full w-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <ul className="mt-4 flex gap-3 overflow-x-auto scrollbar-none">
              {images.map((image, index) => (
                <li key={image.public_id ?? image.url ?? index}>
                  <button
                    type="button"
                    onClick={() => setSelect(index)}
                    aria-label={`Show image ${index + 1} of ${images.length}`}
                    aria-current={select === index}
                    className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 bg-white p-2 transition ${
                      select === index
                        ? "border-brand-500 shadow-soft"
                        : "border-ink-200/70 hover:border-ink-300"
                    }`}
                  >
                    <img
                      src={image.url}
                      onError={onImageError}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Buy box */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {stock > 0 ? (
              <Badge tone="success">In stock · {stock} left</Badge>
            ) : (
              <Badge tone="danger">Out of stock</Badge>
            )}
            {saving > 0 && <Badge tone="warning">Save {saving}%</Badge>}
            <Badge tone="neutral">{safeSold(data.sold_out)} sold</Badge>
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl">
            {name}
          </h1>

          <div className="mt-3 flex items-center gap-2">
            <Ratings rating={safeRating(data.ratings)} size={18} />
            <span className="text-sm text-ink-500">
              {safeRating(data.ratings).toFixed(1)} / 5
              {Array.isArray(data.reviews) && data.reviews.length > 0
                ? ` · ${data.reviews.length} review${data.reviews.length > 1 ? "s" : ""}`
                : " · no reviews yet"}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-3xl font-bold text-ink-900">
              {formatPrice(data.discountPrice ?? data.originalPrice)}
            </span>
            {saving > 0 && (
              <span className="text-lg text-ink-400 line-through">
                {formatPrice(data.originalPrice)}
              </span>
            )}
          </div>

          {data.description && (
            <p className="mt-4 line-clamp-2-safe text-sm leading-relaxed text-ink-500">
              {data.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-ink-200 bg-white">
              <button
                type="button"
                onClick={decrementCount}
                disabled={count <= 1}
                aria-label="Decrease quantity"
                className="flex h-12 w-12 items-center justify-center rounded-l-xl text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <HiOutlineMinus size={16} />
              </button>
              <span
                className="w-12 text-center font-semibold tabular-nums text-ink-900"
                aria-live="polite"
              >
                {count}
              </span>
              <button
                type="button"
                onClick={incrementCount}
                disabled={count >= maxQty}
                aria-label="Increase quantity"
                className="flex h-12 w-12 items-center justify-center rounded-r-xl text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <HiPlus size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={toggleWishlist}
              aria-pressed={click}
              aria-label={click ? "Remove from wishlist" : "Add to wishlist"}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-600 transition hover:border-accent-400 hover:text-accent-500"
            >
              {click ? (
                <AiFillHeart size={22} className="text-accent-500" />
              ) : (
                <AiOutlineHeart size={22} />
              )}
            </button>

            <button
              type="button"
              onClick={addToCartHandler}
              disabled={stock < 1}
              className="inline-flex h-12 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-[15px] font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
            >
              Add to cart
              <AiOutlineShoppingCart size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Seller card */}
          <div className="mt-7 rounded-2xl border border-ink-200/70 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-4">
              <Link to={shopId ? `/shop/preview/${shopId}` : "/products"}>
                <img
                  src={data?.shop?.avatar?.url || productImage(data)}
                  onError={onImageError}
                  alt={`${data?.shop?.name || "Shop"} logo`}
                  className="h-14 w-14 rounded-full border border-ink-200 object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={shopId ? `/shop/preview/${shopId}` : "/products"}
                  className="block truncate font-semibold text-ink-900 transition hover:text-brand-700"
                >
                  {data?.shop?.name || "Marketplace seller"}
                </Link>
                <p className="text-xs text-ink-500">
                  {shopStats.avgRating.toFixed(1)} / 5 average ·{" "}
                  {shopStats.totalProducts} product
                  {shopStats.totalProducts === 1 ? "" : "s"}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                loading={messaging}
                onClick={handleMessageSubmit}
                leftIcon={!messaging ? <AiOutlineMessage aria-hidden="true" /> : undefined}
              >
                Message
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ProductDetailsInfo
        data={data}
        products={products}
        avgRating={shopStats.avgRating}
        totalReviewsLength={shopStats.totalReviews}
      />
    </div>
  );
};

const TABS = [
  { id: 1, label: "Description" },
  { id: 2, label: "Reviews" },
  { id: 3, label: "Seller information" },
];

const ProductDetailsInfo = ({ data, products, avgRating, totalReviewsLength }) => {
  const [active, setactive] = useState(1);
  const reviews = Array.isArray(data?.reviews) ? data.reviews : [];
  const shopId = data?.shop?._id;

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card">
      <div
        role="tablist"
        aria-label="Product information"
        className="flex gap-1 overflow-x-auto border-b border-ink-200 px-2 scrollbar-none"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`product-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`product-panel-${tab.id}`}
            onClick={() => setactive(tab.id)}
            className={`relative shrink-0 px-4 py-4 text-sm font-semibold transition ${
              active === tab.id
                ? "text-brand-700"
                : "text-ink-500 hover:text-ink-800"
            }`}
          >
            {tab.label}
            {active === tab.id && <span className={styles.active_indicator} />}
          </button>
        ))}
      </div>

      <div className="p-5 md:p-7">
        {active === 1 && (
          <div
            role="tabpanel"
            id="product-panel-1"
            aria-labelledby="product-tab-1"
          >
            <p className="whitespace-pre-line text-[15px] leading-8 text-ink-600">
              {data?.description || "This seller has not added a description yet."}
            </p>
          </div>
        )}

        {active === 2 && (
          <div
            role="tabpanel"
            id="product-panel-2"
            aria-labelledby="product-tab-2"
          >
            {reviews.length === 0 ? (
              <EmptyState
                title="No reviews yet"
                description="Be the first to review this product after your order arrives."
              />
            ) : (
              <ul className="space-y-5">
                {reviews.map((item, index) => (
                  <li
                    key={item?._id ?? `${item?.user?._id ?? "review"}-${index}`}
                    className="flex gap-3"
                  >
                    <img
                      src={item?.user?.avatar?.url || productImage(data)}
                      onError={onImageError}
                      alt={`${item?.user?.name || "Customer"} avatar`}
                      className="h-11 w-11 shrink-0 rounded-full border border-ink-200 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink-900">
                          {item?.user?.name || "Customer"}
                        </span>
                        <Ratings rating={safeRating(item?.rating)} size={14} />
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">
                        {item?.comment || item?.message || "No comment left."}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {active === 3 && (
          <div
            role="tabpanel"
            id="product-panel-3"
            aria-labelledby="product-tab-3"
            className="grid gap-8 md:grid-cols-2"
          >
            <div>
              <div className="flex items-center gap-3">
                <img
                  src={data?.shop?.avatar?.url || productImage(data)}
                  onError={onImageError}
                  alt={`${data?.shop?.name || "Shop"} logo`}
                  className="h-14 w-14 rounded-full border border-ink-200 object-cover"
                />
                <div>
                  <h3 className="font-semibold text-ink-900">
                    {data?.shop?.name || "Marketplace seller"}
                  </h3>
                  <p className="text-xs text-ink-500">
                    {avgRating.toFixed(1)} / 5 rating
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-600">
                {data?.shop?.description ||
                  "This seller has not written a store description yet."}
              </p>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-ink-200/70 pb-2">
                <dt className="text-ink-500">Joined</dt>
                <dd className="font-medium text-ink-800">
                  {typeof data?.shop?.createdAt === "string"
                    ? data.shop.createdAt.slice(0, 10)
                    : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-ink-200/70 pb-2">
                <dt className="text-ink-500">Total products</dt>
                <dd className="font-medium text-ink-800">
                  {Array.isArray(products) ? products.length : 0}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-ink-200/70 pb-2">
                <dt className="text-ink-500">Total reviews</dt>
                <dd className="font-medium text-ink-800">{totalReviewsLength}</dd>
              </div>
              <Button
                to={shopId ? `/shop/preview/${shopId}` : "/products"}
                variant="primary"
                className="mt-2"
              >
                Visit store
              </Button>
            </dl>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductDetails;
