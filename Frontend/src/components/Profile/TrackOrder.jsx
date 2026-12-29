import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { FiCheck, FiPackage } from "react-icons/fi";
import { MdOutlineTrackChanges } from "react-icons/md";
import { getAllOrders } from "../../redux/actions/order";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
  cx,
} from "../ui";
import {
  FULFILMENT_FLOW,
  REFUND_STATUSES,
  formatCurrency,
  statusTone,
} from "./ProfileContent";

/**
 * Human copy for each status the backend can set. The keys are the exact
 * strings `Backend/controllers/order.js` writes — misspellings included.
 */
const STEP_COPY = {
  Processing: {
    title: "Order confirmed",
    body: "The shop has your order and is getting it ready.",
  },
  "Transform to Deleivery Partner": {
    title: "Handed to courier",
    body: "Your parcel has been passed to the delivery partner.",
  },
  Shipping: {
    title: "Shipped",
    body: "On its way with our delivery partner.",
  },
  Recevied: {
    title: "Arrived in your city",
    body: "The parcel has reached your local hub.",
  },
  "On the Way": {
    title: "Out for delivery",
    body: "The courier is on the way to your address.",
  },
  Delivered: {
    title: "Delivered",
    body: "This order has been delivered. Enjoy!",
  },
};

/** The refund path the backend walks, and its copy. */
const REFUND_FLOW = ["ProcessingRefund", "Refund Success"];

const REFUND_COPY = {
  ProcessingRefund: {
    title: "Refund requested",
    body: "The shop is reviewing your refund request.",
  },
  "Refund Success": {
    title: "Refund issued",
    body: "The money is on its way back to you.",
  },
};

/** `Processing refund` is an older spelling of the same first refund step. */
const normaliseStatus = (status) =>
  status === "Processing refund" ? "ProcessingRefund" : status;

const TrackOrder = () => {
  const dispatch = useDispatch();
  const { orders, isLoading } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const { id } = useParams();

  const userId = user?._id;
  const [requested, setRequested] = useState(false);

  // Fetch on mount so a direct visit or a refresh of /user/track/order/:id
  // isn't an empty screen.
  useEffect(() => {
    if (!userId) return;
    setRequested(true);
    dispatch(getAllOrders(userId));
  }, [dispatch, userId]);

  const list = Array.isArray(orders) ? orders : [];
  const data = useMemo(
    () => list.find((item) => item?._id === id),
    [list, id],
  );

  // `!requested` covers the first paint, before the fetch effect has run.
  const loading = isLoading || !userId || !requested;

  const isRefund = REFUND_STATUSES.includes(data?.status);
  const flow = isRefund ? REFUND_FLOW : FULFILMENT_FLOW;
  const copy = isRefund ? REFUND_COPY : STEP_COPY;
  const currentIndex = flow.indexOf(normaliseStatus(data?.status));

  if (loading) {
    return (
      <div className="w-11/12 max-w-3xl mx-auto py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Card className="p-6 space-y-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="w-9 h-9 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="w-11/12 max-w-3xl mx-auto py-10">
        <Card>
          <EmptyState
            icon={<MdOutlineTrackChanges size={28} aria-hidden="true" />}
            title="We couldn't find that order"
            description="It may belong to another account, or the link may be out of date."
            action={<Button to="/profile">Back to my orders</Button>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="w-11/12 max-w-3xl mx-auto py-8 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-semibold font-display text-ink-900 tracking-tight">
            Track order
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Order #{String(data._id || "").slice(0, 8)} ·{" "}
            {formatCurrency(data.totalPrice)}
          </p>
        </div>
        <Badge tone={statusTone(data.status)}>{data.status || "Unknown"}</Badge>
      </div>

      <Card className="p-5 sm:p-7">
        <ol className="relative">
          {flow.map((step, index) => {
            const done = currentIndex >= 0 && index < currentIndex;
            const current = index === currentIndex;
            const text = copy[step] || { title: step, body: "" };
            const isLast = index === flow.length - 1;

            return (
              <li key={step} className="flex gap-4 pb-6 last:pb-0">
                <div className="flex flex-col items-center">
                  <span
                    className={cx(
                      "w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition",
                      done && "bg-emerald-100 text-emerald-700",
                      current && "bg-brand-600 text-white shadow-card",
                      !done && !current && "bg-ink-100 text-ink-400",
                    )}
                    aria-hidden="true"
                  >
                    {done ? <FiCheck size={18} /> : <FiPackage size={16} />}
                  </span>
                  {!isLast && (
                    <span
                      className={cx(
                        "w-0.5 flex-1 mt-1 rounded-full",
                        done ? "bg-emerald-300" : "bg-ink-200",
                      )}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="pt-1 min-w-0">
                  <p
                    className={cx(
                      "text-sm font-semibold",
                      current ? "text-brand-700" : done ? "text-ink-900" : "text-ink-400",
                    )}
                  >
                    {text.title}
                    {current && (
                      <span className="sr-only"> (current status)</span>
                    )}
                  </p>
                  <p
                    className={cx(
                      "text-sm mt-0.5",
                      current || done ? "text-ink-600" : "text-ink-400",
                    )}
                  >
                    {text.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {currentIndex < 0 && (
          <p className="text-sm text-ink-500 border-t border-ink-100 pt-4 mt-2">
            Current status: <strong>{data.status || "Unknown"}</strong>
          </p>
        )}
      </Card>

      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <Button to={`/user/order/${data._id}`} variant="secondary">
          View order details
        </Button>
        <Link
          to="/inbox"
          className="inline-flex items-center justify-center h-11 px-5 text-sm font-semibold text-brand-700 hover:underline"
        >
          Message the shop
        </Link>
      </div>
    </div>
  );
};

export default TrackOrder;
