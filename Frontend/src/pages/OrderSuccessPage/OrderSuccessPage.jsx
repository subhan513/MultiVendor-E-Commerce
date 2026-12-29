import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiCheck, FiCheckCircle } from "react-icons/fi";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import CheckoutSteps from "../../components/Checkout/CheckoutSteps.jsx";
import { getAllOrders } from "../../redux/actions/order";
import { Badge, Button, Card, Skeleton } from "../../components/ui";
import { formatCurrency, statusTone } from "../../components/Profile/ProfileContent";

const OrderSuccessPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <CheckoutSteps active={3} />
        <Success />
      </main>
      <Footer />
    </div>
  );
};

const Success = () => {
  const dispatch = useDispatch();
  const { orders, isLoading } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const userId = user?._id;

  // Fetch so the page can show the order that was just placed rather than a
  // bare "thanks" with no detail — and so a refresh still works.
  useEffect(() => {
    if (!userId) return;
    dispatch(getAllOrders(userId));
  }, [dispatch, userId]);

  const latest = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    if (list.length === 0) return null;
    return [...list].sort(
      (a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0),
    )[0];
  }, [orders]);

  const loading = Boolean(userId) && isLoading && !latest;

  return (
    <div className="w-11/12 max-w-2xl mx-auto mt-8 text-center">
      {/*
        A CSS/SVG tick rather than a Lottie animation: it needs no runtime, no
        300 KB JSON asset, and cannot break if the animation package changes.
      */}
      <div
        className="w-24 h-24 mx-auto mb-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-scale-in"
        aria-hidden="true"
      >
        <FiCheck size={48} strokeWidth={3} />
      </div>

      <h1 className="text-2xl md:text-3xl font-semibold font-display text-ink-900 tracking-tight">
        Your order is confirmed
      </h1>
      <p className="mt-2 text-ink-600">
        Thank you! We've sent the details to{" "}
        <span className="font-medium text-ink-800">
          {user?.email || "your email address"}
        </span>
        .
      </p>

      {loading ? (
        <Card className="mt-8 p-5 text-left space-y-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/5" />
        </Card>
      ) : latest ? (
        <Card className="mt-8 p-5 text-left">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-xs text-ink-500">Order number</p>
              <p className="font-semibold text-ink-900">
                #{String(latest._id || "").slice(0, 8)}
              </p>
            </div>
            <Badge tone={statusTone(latest.status)}>
              {latest.status || "Processing"}
            </Badge>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-ink-500 text-xs">Items</dt>
              <dd className="text-ink-800 font-medium">
                {latest.cart?.length ?? 0}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs">Total</dt>
              <dd className="text-ink-800 font-medium">
                {formatCurrency(latest.totalPrice)}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <Button to={`/user/track/order/${latest._id}`} fullWidth>
              Track this order
            </Button>
            <Button
              to={`/user/order/${latest._id}`}
              variant="secondary"
              fullWidth
            >
              View details
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="mt-8 p-5 flex items-center gap-3 text-left">
          <FiCheckCircle
            size={22}
            className="text-emerald-600 shrink-0"
            aria-hidden="true"
          />
          <p className="text-sm text-ink-600">
            Your order has been placed. You'll find it under “My orders” in your
            account in a moment.
          </p>
        </Card>
      )}

      <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
        <Button to="/products" variant="outline">
          Keep shopping
        </Button>
        <Button to="/profile" variant="ghost">
          Go to my account
        </Button>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
