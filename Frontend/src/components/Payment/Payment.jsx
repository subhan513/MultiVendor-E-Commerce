import React, { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiAlertTriangle,
  FiCreditCard,
  FiLock,
  FiShoppingBag,
  FiTruck,
} from "react-icons/fi";
import {
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { server } from "../../server";
import { clearCart } from "../../redux/actions/cart";
import { getApiErrorMessage } from "../../utils/apiError";
import { readJSON, removeKey } from "../../utils/storage";
import { Badge, Button, Card, EmptyState, Input, cx } from "../ui";
import { formatMoney } from "../../currency";

// The amount on the pay button has to be the amount the card is charged, in
// the currency it is charged in, so it formats through the shared helper.
const money = formatMoney;

const STRIPE_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "16px",
      lineHeight: "1.6",
      color: "#1e293b",
      "::placeholder": { color: "#94a3b8" },
    },
    invalid: { color: "#e11d48" },
  },
};

/** Shared wrapper so the Stripe iframes line up with our own inputs. */
const elementShell =
  "w-full h-11 px-3 rounded-xl border border-ink-200 bg-white shadow-soft flex flex-col justify-center transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15";

/* ------------------------------------------------------------- boundary */

/**
 * `useStripe()` throws when it is rendered outside an `<Elements>` provider,
 * and `/payment` is only wrapped in `<Elements>` when a publishable key could
 * be fetched. Without this boundary the whole page white-screened whenever
 * the key was missing — the customer saw a blank screen and assumed their
 * click "did nothing".
 */
class StripeBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/* --------------------------------------------------------------- screen */

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);

  // Guarded read: a corrupt entry used to throw and white-screen this route.
  const orderData = useMemo(() => readJSON("OrderData", {}) || {}, []);

  const [select, setSelect] = useState(0);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | processing | error
  const [failure, setFailure] = useState("");

  const cartItems = Array.isArray(orderData?.cartItems)
    ? orderData.cartItems
    : [];

  const order = useMemo(
    () => ({
      cartItems: orderData?.cartItems,
      shippingAddress: orderData?.shippingAddress,
      user: user && user,
      totalPrice: orderData?.totalPrice,
    }),
    [orderData, user],
  );

  /**
   * Clear the cart through redux so the store and localStorage stay in step —
   * the old code wrote to localStorage and then forced a full page reload.
   */
  const finishOrder = useCallback(() => {
    dispatch(clearCart());
    removeKey("OrderData");
    setOpen(false);
    setStatus("idle");
    toast.success("Order placed. Thank you!");
    navigate("/order/success");
  }, [dispatch, navigate]);

  const createOrder = useCallback(
    async (paymentInfo) => {
      const config = { headers: { "Content-Type": "application/json" } };
      await axios.post(
        `${server}/order/create-order`,
        { ...order, paymentInfo },
        config,
      );
      finishOrder();
    },
    [order, finishOrder],
  );

  const cashOnDeliveryHandler = async (e) => {
    e.preventDefault();
    if (status === "processing") return;

    setStatus("processing");
    setFailure("");
    try {
      await createOrder({ type: "Cash On Delievery" });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We couldn't place that order. Please try again.",
      );
      setFailure(message);
      setStatus("error");
      toast.error(message);
    }
  };

  /* ------------------------------------------------------------ render */

  if (cartItems.length === 0) {
    return (
      <div className="w-11/12 max-w-3xl mx-auto py-10">
        <Card>
          <EmptyState
            icon={<FiShoppingBag size={28} aria-hidden="true" />}
            title="Nothing to pay for yet"
            description="Your checkout session has expired or your cart is empty. Start again from the cart."
            action={<Button to="/products">Browse products</Button>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="w-11/12 max-w-[1100px] mx-auto py-6 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
        <div className="space-y-4">
          {failure && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <FiAlertTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{failure}</span>
            </div>
          )}

          <PaymentInfo
            select={select}
            setSelect={setSelect}
            user={user}
            open={open}
            setOpen={setOpen}
            status={status}
            setStatus={setStatus}
            setFailure={setFailure}
            orderData={orderData}
            createOrder={createOrder}
            cashOnDeliveryHandler={cashOnDeliveryHandler}
          />
        </div>

        <div className="lg:sticky lg:top-24 self-start">
          <CartData orderData={orderData} />
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------- PaymentInfo */

const PaymentInfo = ({
  user,
  select,
  setSelect,
  status,
  setStatus,
  setFailure,
  orderData,
  createOrder,
  cashOnDeliveryHandler,
}) => {
  const processing = status === "processing";

  return (
    <Card className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-semibold font-display text-ink-900 tracking-tight">
            How would you like to pay?
          </h2>
          <p className="text-sm text-ink-500 mt-1">
            Choose a method and confirm your order.
          </p>
        </div>
        <Badge tone="success">
          <FiLock aria-hidden="true" />
          Secure
        </Badge>
      </div>

      <div className="space-y-3">
        <MethodOption
          id="pay-card"
          selected={select === 1}
          disabled={processing}
          onSelect={() => setSelect(1)}
          icon={<FiCreditCard size={20} aria-hidden="true" />}
          title="Debit or credit card"
          subtitle="Processed securely by Stripe. We never see your card number."
        >
          <StripeBoundary fallback={<PaymentUnavailable />}>
            <CardPaymentForm
              user={user}
              orderData={orderData}
              createOrder={createOrder}
              status={status}
              setStatus={setStatus}
              setFailure={setFailure}
            />
          </StripeBoundary>
        </MethodOption>

        <MethodOption
          id="pay-cod"
          selected={select === 2}
          disabled={processing}
          onSelect={() => setSelect(2)}
          icon={<FiTruck size={20} aria-hidden="true" />}
          title="Cash on delivery"
          subtitle="Pay the courier when your order arrives."
        >
          <form onSubmit={cashOnDeliveryHandler}>
            <Button type="submit" loading={processing} fullWidth size="lg">
              {processing ? "Placing your order…" : "Confirm order"}
            </Button>
          </form>
        </MethodOption>
      </div>

      {select === 0 && (
        <p className="mt-5 text-sm text-ink-500">
          Select a payment method above to continue.
        </p>
      )}
    </Card>
  );
};

const MethodOption = ({
  id,
  selected,
  disabled,
  onSelect,
  icon,
  title,
  subtitle,
  children,
}) => (
  <div
    className={cx(
      "rounded-xl border transition",
      selected
        ? "border-brand-400 bg-brand-50/50 shadow-soft"
        : "border-ink-200 bg-white hover:border-ink-300",
    )}
  >
    <label
      htmlFor={id}
      className={cx(
        "flex items-start gap-3 p-4",
        disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
      )}
    >
      <input
        type="radio"
        id={id}
        name="payment"
        checked={selected}
        disabled={disabled}
        onChange={onSelect}
        className="mt-1 w-4 h-4 accent-brand-600 cursor-pointer"
      />
      <span
        className={cx(
          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
          selected ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500",
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink-900">{title}</span>
        <span className="block text-xs text-ink-500 mt-0.5">{subtitle}</span>
      </span>
    </label>

    {selected && <div className="px-4 pb-4 pt-1">{children}</div>}
  </div>
);

/** Shown when `/payment` was rendered without a Stripe `<Elements>` provider. */
const PaymentUnavailable = () => (
  <div
    role="alert"
    className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800"
  >
    <p className="font-semibold">Card payments are unavailable right now</p>
    <p className="mt-1">
      We couldn't reach our payment provider. Please choose cash on delivery, or
      try again in a few minutes.
    </p>
  </div>
);

/* ------------------------------------------------------- CardPaymentForm */

/**
 * Isolated so the Stripe hooks are only ever called inside `<Elements>`;
 * `StripeBoundary` above catches the throw when the provider is missing.
 */
const CardPaymentForm = ({
  user,
  orderData,
  createOrder,
  status,
  setStatus,
  setFailure,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const processing = status === "processing";

  const amount = Math.round((Number(orderData?.totalPrice) || 0) * 100);

  const paymentHandler = async (e) => {
    e.preventDefault();
    if (processing) return;

    // The provider exists but Stripe.js may still be loading.
    if (!stripe || !elements) {
      setFailure("The payment form is still loading. Please try again.");
      setStatus("error");
      return;
    }

    if (amount <= 0) {
      setFailure("This order has no payable amount.");
      setStatus("error");
      return;
    }

    setStatus("processing");
    setFailure("");

    try {
      const { data } = await axios.post(
        `${server}/payment/process`,
        { amount },
        { headers: { "Content-Type": "application/json" } },
      );

      const client_secret = data?.client_secret;
      if (!client_secret) {
        throw new Error("The payment could not be started. Please try again.");
      }

      const card = elements.getElement(CardNumberElement);
      if (!card) {
        throw new Error("Please enter your card details.");
      }

      const result = await stripe.confirmCardPayment(client_secret, {
        payment_method: { card },
      });

      if (result.error) {
        const message =
          result.error.message || "Your card was declined. Please try another.";
        setFailure(message);
        setStatus("error");
        toast.error(message);
        return;
      }

      if (result.paymentIntent?.status === "succeeded") {
        await createOrder({
          id: result.paymentIntent.id,
          status: result.paymentIntent.status,
          type: "Credit Card",
        });
      } else {
        const message =
          "The payment didn't complete. No money has been taken — please try again.";
        setFailure(message);
        setStatus("error");
        toast.error(message);
      }
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We couldn't take that payment. Please try again.",
      );
      setFailure(message);
      setStatus("error");
      toast.error(message);
    }
  };

  return (
    <form onSubmit={paymentHandler} className="space-y-4">
      <Input
        label="Name on card"
        defaultValue={user?.name || ""}
        autoComplete="cc-name"
        disabled={processing}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="card-number-element"
            className="block text-sm font-medium text-ink-700 mb-1.5"
          >
            Card number
          </label>
          <div className={elementShell} id="card-number-element">
            <CardNumberElement options={STRIPE_ELEMENT_OPTIONS} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="card-expiry-element"
              className="block text-sm font-medium text-ink-700 mb-1.5"
            >
              Expiry
            </label>
            <div className={elementShell} id="card-expiry-element">
              <CardExpiryElement options={STRIPE_ELEMENT_OPTIONS} />
            </div>
          </div>
          <div>
            <label
              htmlFor="card-cvc-element"
              className="block text-sm font-medium text-ink-700 mb-1.5"
            >
              CVC
            </label>
            <div className={elementShell} id="card-cvc-element">
              <CardCvcElement options={STRIPE_ELEMENT_OPTIONS} />
            </div>
          </div>
        </div>
      </div>

      <Button type="submit" loading={processing} fullWidth size="lg">
        {processing
          ? "Processing payment…"
          : `Pay ${money(orderData?.totalPrice)}`}
      </Button>
      <p className="text-xs text-ink-500 flex items-center gap-1.5">
        <FiLock size={13} aria-hidden="true" />
        Your card details go straight to Stripe over an encrypted connection.
      </p>
    </form>
  );
};

/* ------------------------------------------------------------- CartData */

const CartData = ({ orderData }) => {
  const items = Array.isArray(orderData?.cartItems) ? orderData.cartItems : [];

  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-ink-900 mb-4">
        Order summary
      </h2>

      <ul className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item._id} className="flex items-center gap-3">
            <Thumb item={item} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink-900 line-clamp-2-safe">
                {item?.name || "Item"}
              </p>
              <p className="text-xs text-ink-500">Qty {item?.qty || 1}</p>
            </div>
            <p className="text-sm font-semibold text-ink-900 shrink-0">
              {money(
                (Number(item?.qty) || 0) * (Number(item?.discountPrice) || 0),
              )}
            </p>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-ink-100 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-500">Subtotal</dt>
          <dd className="font-semibold text-ink-900">
            {money(orderData?.subTotalPrice)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">Shipping</dt>
          <dd className="font-semibold text-ink-900">
            {money(orderData?.shipping)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">Discount</dt>
          <dd className="font-semibold text-emerald-700">
            {Number(orderData?.discountedPrice)
              ? `\u2212${money(orderData.discountedPrice)}`
              : money(0)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-ink-100 pt-3 mt-1">
          <dt className="text-base font-semibold text-ink-900">Total due</dt>
          <dd className="text-lg font-bold text-ink-900">
            {money(orderData?.totalPrice)}
          </dd>
        </div>
      </dl>

      {orderData?.shippingAddress?.address1 && (
        <div className="mt-5 border-t border-ink-100 pt-4">
          <p className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Delivering to
          </p>
          <p className="text-sm text-ink-600 mt-1">
            {[
              orderData.shippingAddress.address1,
              orderData.shippingAddress.address2,
              orderData.shippingAddress.zipCode,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      )}
    </Card>
  );
};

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

export default Payment;
