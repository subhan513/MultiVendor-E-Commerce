import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { formatMoney } from "../../currency";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Country, State } from "country-state-city";
import { FiCheck, FiShoppingBag, FiTag } from "react-icons/fi";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  cx,
} from "../ui";

// Checkout quotes what the card will be charged, so it formats through the
// shared helper rather than printing a symbol of its own.
const money = formatMoney;

const Checkout = () => {
  const { user } = useSelector((state) => state.user);
  const { cartItems } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  const items = useMemo(
    () => (Array.isArray(cartItems) ? cartItems : []),
    [cartItems],
  );

  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [userInfo, setuserInfo] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [errors, setErrors] = useState({});

  const [couponCode, setCouponCode] = useState("");
  const [CouponCodeData, setCouponCodeData] = useState(null);
  const [discountedPrice, setDiscountedPrice] = useState(0);
  const [couponStatus, setCouponStatus] = useState(null); // {tone, message}
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ----------------------------------------------------------- totals */

  const subTotalPrice = useMemo(
    () =>
      items.reduce(
        (acc, item) =>
          acc + (Number(item?.qty) || 0) * (Number(item?.discountPrice) || 0),
        0,
      ),
    [items],
  );

  const shipping = subTotalPrice * 0.1;
  // Never let a coupon push the order below zero.
  const discount = CouponCodeData
    ? Math.min(Number(discountedPrice) || 0, subTotalPrice + shipping)
    : 0;
  const discountPercentage = CouponCodeData ? discount : "";
  const totalPrice = (subTotalPrice + shipping - discount).toFixed(2);

  /* -------------------------------------------------- saved addresses */

  const savedAddresses = Array.isArray(user?.addresses) ? user.addresses : [];

  const applySavedAddress = (item) => {
    setSelectedAddressId(item?._id || "");
    setAddress1(item?.address1 || "");
    setAddress2(item?.address2 || "");
    setCity(item?.city || "");
    setCountry(item?.country || "");
    setZipCode(item?.zipCode != null ? String(item.zipCode) : "");
    setErrors({});
  };

  /* ----------------------------------------------------- validation */

  const validate = () => {
    const next = {};
    if (!country) next.country = "Choose a country.";
    if (!city) next.city = "Choose a state or region.";
    if (!address1.trim()) next.address1 = "Enter the street address.";
    if (!String(zipCode).trim()) next.zipCode = "Enter a zip or postal code.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const paymentSubmit = () => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!validate()) {
      toast.error("Please complete the delivery address before continuing.");
      return;
    }

    const shippingAddress = { address1, address2, zipCode, country, city };
    const orderData = {
      cartItems: items,
      totalPrice: Number(totalPrice) || 0,
      subTotalPrice: Number(subTotalPrice) || 0,
      shipping: Number(shipping) || 0,
      discountedPrice: Number(discount) || 0,
      shippingAddress,
      user,
    };

    localStorage.setItem("OrderData", JSON.stringify(orderData));
    navigate("/payment");
  };

  /* --------------------------------------------------------- coupon */

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = couponCode.trim();
    if (applyingCoupon) return;
    if (!code) {
      setCouponStatus({ tone: "danger", message: "Enter a coupon code first." });
      return;
    }

    setApplyingCoupon(true);
    setCouponStatus(null);
    try {
      const response = await axios.get(
        `${server}/coupon/get-coupon-value/${code}`,
      );
      const coupon = response?.data?.couponCode;

      if (!coupon) {
        setCouponStatus({
          tone: "danger",
          message: "That coupon code doesn't exist.",
        });
        return;
      }

      const value = Number(coupon?.value) || 0;
      const shopId = coupon?.shop?._id || coupon?.shop;
      const eligibleItems = items.filter(
        (item) => String(item?.shopId) === String(shopId),
      );

      // `filter` always returns an array, so the old truthiness check accepted
      // coupons for shops that weren't even in the cart.
      if (eligibleItems.length === 0) {
        setCouponStatus({
          tone: "danger",
          message: "This coupon doesn't apply to anything in your cart.",
        });
        return;
      }

      const eligiblePrice = eligibleItems.reduce(
        (acc, item) =>
          acc + (Number(item?.qty) || 0) * (Number(item?.discountPrice) || 0),
        0,
      );

      setDiscountedPrice((eligiblePrice * value) / 100);
      setCouponCodeData(coupon);
      setCouponStatus({
        tone: "success",
        message: `“${coupon.name || code}” applied — ${value}% off eligible items.`,
      });
      setCouponCode("");
    } catch (error) {
      setCouponStatus({
        tone: "danger",
        message: getApiErrorMessage(
          error,
          "We couldn't check that coupon. Please try again.",
        ),
      });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCouponCodeData(null);
    setDiscountedPrice(0);
    setCouponStatus(null);
  };

  /* ---------------------------------------------------------- render */

  if (items.length === 0) {
    return (
      <div className="w-11/12 max-w-3xl mx-auto py-10">
        <Card>
          <EmptyState
            icon={<FiShoppingBag size={28} aria-hidden="true" />}
            title="Your cart is empty"
            description="Add something you like and come back here to check out."
            action={<Button to="/products">Browse products</Button>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="w-11/12 max-w-[1200px] mx-auto py-6 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
        <ShippingInfo
          user={user}
          country={country}
          setCountry={setCountry}
          city={city}
          setCity={setCity}
          userInfo={userInfo}
          setuserInfo={setuserInfo}
          address1={address1}
          setAddress1={setAddress1}
          address2={address2}
          setAddress2={setAddress2}
          zipCode={zipCode}
          setZipCode={setZipCode}
          errors={errors}
          savedAddresses={savedAddresses}
          selectedAddressId={selectedAddressId}
          applySavedAddress={applySavedAddress}
        />

        {/* The summary stays in view while the address form is filled in. */}
        <div className="lg:sticky lg:top-24 self-start space-y-4">
          <CartData
            items={items}
            handleSubmit={handleSubmit}
            totalPrice={totalPrice}
            shipping={shipping}
            subTotalPrice={subTotalPrice}
            CouponCodeData={CouponCodeData}
            discountPercentage={discountPercentage}
            couponCode={couponCode}
            setCouponCode={setCouponCode}
            couponStatus={couponStatus}
            applyingCoupon={applyingCoupon}
            removeCoupon={removeCoupon}
          />

          <Button fullWidth size="lg" onClick={paymentSubmit}>
            Continue to payment
          </Button>
          <p className="text-xs text-ink-500 text-center">
            You will review everything before paying.
          </p>
        </div>
      </div>
    </div>
  );
};

/* --------------------------------------------------------- ShippingInfo */

const ShippingInfo = ({
  user,
  country,
  setCountry,
  setCity,
  city,
  setAddress1,
  address1,
  setAddress2,
  address2,
  zipCode,
  setZipCode,
  setuserInfo,
  userInfo,
  errors,
  savedAddresses,
  selectedAddressId,
  applySavedAddress,
}) => {
  const countries = useMemo(() => Country.getAllCountries() || [], []);
  const states = useMemo(
    () => (country ? State.getStatesOfCountry(country) || [] : []),
    [country],
  );

  return (
    <Card className="p-5 sm:p-7">
      <h2 className="text-xl font-semibold font-display text-ink-900 tracking-tight">
        Delivery address
      </h2>
      <p className="text-sm text-ink-500 mt-1 mb-6">
        We'll send your order and updates here.
      </p>

      {savedAddresses.length > 0 && (
        <div className="mb-6">
          <button
            type="button"
            onClick={() => setuserInfo(!userInfo)}
            aria-expanded={userInfo}
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            {userInfo ? "Hide saved addresses" : "Use a saved address"}
          </button>

          {userInfo && (
            <ul className="mt-3 space-y-2">
              {savedAddresses.map((item) => {
                const selected = selectedAddressId === item._id;
                return (
                  <li key={item._id || `${item.address1}-${item.zipCode}`}>
                    <button
                      type="button"
                      onClick={() => applySavedAddress(item)}
                      aria-pressed={selected}
                      className={cx(
                        "w-full text-left rounded-xl border p-3 transition flex items-start gap-3",
                        selected
                          ? "border-brand-400 bg-brand-50"
                          : "border-ink-200 bg-white hover:bg-ink-50",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cx(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 shrink-0",
                          selected
                            ? "border-brand-600 bg-brand-600 text-white"
                            : "border-ink-300",
                        )}
                      >
                        {selected && <FiCheck size={12} />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink-900">
                          {item.addressType || "Saved address"}
                        </span>
                        <span className="block text-sm text-ink-600 truncate">
                          {[item.address1, item.address2]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <form className="space-y-4" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full name"
            value={user?.name || ""}
            readOnly
            autoComplete="name"
            hint="From your account."
          />
          <Input
            label="Email address"
            type="email"
            value={user?.email || ""}
            readOnly
            autoComplete="email"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={user?.phoneNumber != null ? String(user.phoneNumber) : ""}
            readOnly
            autoComplete="tel"
          />
          <Input
            label="Zip / postal code"
            required
            inputMode="numeric"
            value={zipCode}
            error={errors.zipCode}
            autoComplete="postal-code"
            onChange={(e) => setZipCode(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Country"
            required
            value={country}
            error={errors.country}
            onChange={(e) => {
              setCountry(e.target.value);
              setCity("");
            }}
          >
            <option value="">Choose your country</option>
            {countries.map((item) => (
              <option key={item.isoCode} value={item.isoCode}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            label="State / region"
            required
            value={city}
            error={errors.city}
            disabled={!country}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">
              {country
                ? states.length
                  ? "Choose your state or region"
                  : "No regions listed for this country"
                : "Choose a country first"}
            </option>
            {states.map((item) => (
              <option key={item.isoCode} value={item.isoCode}>
                {item.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Address line 1"
            required
            value={address1}
            error={errors.address1}
            autoComplete="address-line1"
            onChange={(e) => setAddress1(e.target.value)}
          />
          <Input
            label="Address line 2"
            value={address2}
            hint="Apartment, suite or landmark — optional."
            autoComplete="address-line2"
            onChange={(e) => setAddress2(e.target.value)}
          />
        </div>
      </form>
    </Card>
  );
};

/* ------------------------------------------------------------- CartData */

const CartData = ({
  items,
  handleSubmit,
  totalPrice,
  shipping,
  subTotalPrice,
  CouponCodeData,
  discountPercentage,
  setCouponCode,
  couponCode,
  couponStatus,
  applyingCoupon,
  removeCoupon,
}) => {
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-ink-900 mb-4">
        Order summary
      </h2>

      <ul className="space-y-3 mb-4 max-h-56 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item._id} className="flex items-center gap-3">
            <Thumb item={item} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink-900 line-clamp-2-safe">
                {item?.name || "Item"}
              </p>
              <p className="text-xs text-ink-500">
                Qty {item?.qty || 1} · {money(item?.discountPrice)}
              </p>
            </div>
            <p className="text-sm font-semibold text-ink-900 shrink-0">
              {money((Number(item?.qty) || 0) * (Number(item?.discountPrice) || 0))}
            </p>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-ink-100 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-500">Subtotal</dt>
          <dd className="font-semibold text-ink-900">{money(subTotalPrice)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">Shipping</dt>
          <dd className="font-semibold text-ink-900">{money(shipping)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">Discount</dt>
          <dd className="font-semibold text-emerald-700">
            {discountPercentage ? `\u2212${money(discountPercentage)}` : money(0)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-ink-100 pt-3 mt-1">
          <dt className="text-base font-semibold text-ink-900">Total</dt>
          <dd className="text-lg font-bold text-ink-900">{money(totalPrice)}</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-ink-100 pt-4">
        {CouponCodeData ? (
          <div className="flex items-center justify-between gap-2">
            <Badge tone="success">
              <FiTag aria-hidden="true" />
              {CouponCodeData.name || "Coupon applied"}
            </Badge>
            <button
              type="button"
              onClick={removeCoupon}
              className="text-xs font-semibold text-accent-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <Input
              label="Coupon code"
              placeholder="Enter a code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              leftIcon={<FiTag size={16} aria-hidden="true" />}
            />
            <Button
              type="submit"
              variant="outline"
              fullWidth
              loading={applyingCoupon}
            >
              {applyingCoupon ? "Checking…" : "Apply code"}
            </Button>
          </form>
        )}

        {couponStatus && (
          <p
            role="status"
            className={cx(
              "mt-3 text-xs font-medium",
              couponStatus.tone === "success"
                ? "text-emerald-700"
                : "text-accent-600",
            )}
          >
            {couponStatus.message}
          </p>
        )}
      </div>
    </Card>
  );
};

/** Product thumbnail with a neutral placeholder when there is no image. */
const Thumb = ({ item }) => {
  const [broken, setBroken] = useState(false);
  const url = item?.images?.[0]?.url;

  if (!url || broken) {
    return (
      <div
        className="w-12 h-12 rounded-lg bg-ink-100 text-ink-400 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <FiShoppingBag size={18} />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={item?.name ? `${item.name} thumbnail` : "Product thumbnail"}
      onError={() => setBroken(true)}
      className="w-12 h-12 rounded-lg object-cover border border-ink-200/70 shrink-0"
    />
  );
};

export default Checkout;
