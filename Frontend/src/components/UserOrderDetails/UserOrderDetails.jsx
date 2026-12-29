import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { BsFillBagFill } from "react-icons/bs";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { FiCheck, FiPackage, FiShoppingBag } from "react-icons/fi";
import { server } from "../../server";
import { getAllOrders } from "../../redux/actions/order";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  Skeleton,
  Textarea,
  cx,
} from "../ui";
import {
  FULFILMENT_FLOW,
  REFUND_STATUSES,
  formatCurrency,
  statusTone,
} from "../Profile/ProfileContent";

const OrderDetails = () => {
  const dispatch = useDispatch();
  const { orders, isLoading } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const { id } = useParams();

  const [open, setOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refunding, setRefunding] = useState(false);

  const userId = user?._id;
  const [requested, setRequested] = useState(false);

  // Fetch on mount: a direct visit to /user/order/:id has nothing in the store.
  useEffect(() => {
    if (!userId) return;
    setRequested(true);
    dispatch(getAllOrders(userId));
  }, [dispatch, userId]);

  const list = Array.isArray(orders) ? orders : [];
  const data = useMemo(() => list.find((item) => item?._id === id), [list, id]);

  const cart = Array.isArray(data?.cart) ? data.cart : [];
  // `!requested` covers the first paint, before the fetch effect has run.
  const loading = isLoading || !userId || !requested;

  const isRefund = REFUND_STATUSES.includes(data?.status);
  const currentStep = FULFILMENT_FLOW.indexOf(data?.status);

  const openReview = (item) => {
    setSelectedItem(item);
    setRating(5);
    setComment("");
    setOpen(true);
  };

  const reviewHandler = async () => {
    if (submittingReview) return;
    if (!selectedItem?._id) {
      toast.error("Pick a product to review first.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await axios.put(
        `${server}/product/create-new-review`,
        {
          user,
          rating,
          message: comment,
          productId: selectedItem?._id,
          orderId: id,
        },
        { withCredentials: true },
      );
      toast.success(res?.data?.message || "Thanks for your review!");
      dispatch(getAllOrders(userId));
      setComment("");
      setRating(5);
      setOpen(false);
      setSelectedItem(null);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not save your review. Please try again."),
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const RefundHandler = async () => {
    if (refunding) return;
    setRefunding(true);
    try {
      const res = await axios.put(`${server}/order/refund-Status/${id}`, {
        status: "ProcessingRefund",
      });
      toast.success(res?.data?.message || "Refund requested.");
      dispatch(getAllOrders(userId));
      setRefundOpen(false);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not request a refund. Please try again."),
      );
    } finally {
      setRefunding(false);
    }
  };

  /* ---------------------------------------------------------- render */

  if (loading) {
    return (
      <div className="w-11/12 max-w-4xl mx-auto py-10 space-y-5">
        <Skeleton className="h-8 w-56" />
        <Card className="p-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="w-20 h-20 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-3 w-1/4" />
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
            icon={<FiShoppingBag size={28} aria-hidden="true" />}
            title="We couldn't find that order"
            description="It may belong to another account, or the link may be out of date."
            action={<Button to="/profile">Back to my orders</Button>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="w-11/12 max-w-5xl mx-auto py-6 md:py-10">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <BsFillBagFill size={20} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold font-display text-ink-900 tracking-tight">
              Order details
            </h1>
            <p className="text-sm text-ink-500">
              #{String(data._id || "").slice(0, 8)} · placed{" "}
              {data.createdAt
                ? new Date(data.createdAt).toLocaleDateString()
                : "—"}
            </p>
          </div>
        </div>
        <Badge tone={statusTone(data.status)}>{data.status || "Unknown"}</Badge>
      </header>

      {/* Status timeline driven by the order's real status */}
      {!isRefund && (
        <Card className="p-5 sm:p-6 mb-5">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
            Progress
          </h2>
          <ol className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-0">
            {FULFILMENT_FLOW.map((step, index) => {
              const done = currentStep >= 0 && index < currentStep;
              const current = index === currentStep;
              return (
                <li
                  key={step}
                  className="flex sm:flex-col items-center sm:flex-1 gap-3 sm:gap-2 sm:text-center"
                >
                  <span
                    aria-hidden="true"
                    className={cx(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold",
                      done && "bg-emerald-100 text-emerald-700",
                      current && "bg-brand-600 text-white shadow-card",
                      !done && !current && "bg-ink-100 text-ink-400",
                    )}
                  >
                    {done ? <FiCheck size={15} /> : <FiPackage size={14} />}
                  </span>
                  <span
                    className={cx(
                      "text-xs leading-snug",
                      current
                        ? "text-brand-700 font-semibold"
                        : done
                          ? "text-ink-700"
                          : "text-ink-400",
                    )}
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      {/* Items */}
      <Card className="p-5 sm:p-6 mb-5">
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
          Items ({cart.length})
        </h2>
        {cart.length === 0 ? (
          <p className="text-sm text-ink-500">
            This order has no items recorded.
          </p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {cart.map((item, index) => (
              <li
                key={item?._id || index}
                className="flex flex-col sm:flex-row sm:items-center gap-4 py-4 first:pt-0 last:pb-0"
              >
                <Thumb item={item} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900">
                    {item?.name || "Product"}
                  </p>
                  <p className="text-sm text-ink-500 mt-0.5">
                    {formatCurrency(item?.discountPrice)} × {item?.qty ?? 1}
                  </p>
                </div>
                {!item?.isReviewed && data?.status === "Delivered" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openReview(item)}
                    className="self-start sm:self-auto"
                  >
                    Write a review
                  </Button>
                )}
                {item?.isReviewed && (
                  <Badge tone="success">Reviewed</Badge>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-ink-100 mt-4 pt-4 flex justify-between items-center">
          <span className="text-sm text-ink-500">Total paid</span>
          <span className="text-lg font-bold text-ink-900">
            {formatCurrency(data.totalPrice)}
          </span>
        </div>
      </Card>

      {/* Address + payment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
            Shipping address
          </h2>
          <address className="not-italic text-sm text-ink-700 space-y-1">
            <p>
              {[
                data?.shippingAddress?.address1,
                data?.shippingAddress?.address2,
              ]
                .filter(Boolean)
                .join(", ") || "—"}
            </p>
            <p>
              {[data?.shippingAddress?.city, data?.shippingAddress?.country]
                .filter(Boolean)
                .join(", ") || "—"}
            </p>
            {data?.shippingAddress?.zipCode ? (
              <p>{data.shippingAddress.zipCode}</p>
            ) : null}
            {data?.user?.phoneNumber ? <p>{data.user.phoneNumber}</p> : null}
          </address>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
            Payment
          </h2>
          <dl className="text-sm space-y-2">
            <div className="flex justify-between">
              <dt className="text-ink-500">Method</dt>
              <dd className="text-ink-800 font-medium">
                {data?.paymentInfo?.type || "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">Status</dt>
              <dd className="text-ink-800 font-medium">
                {data?.paymentInfo?.status || "Not paid online"}
              </dd>
            </div>
          </dl>

          {data?.status === "Delivered" && (
            <Button
              variant="danger"
              size="sm"
              className="mt-4"
              onClick={() => setRefundOpen(true)}
            >
              Request a refund
            </Button>
          )}
          {isRefund && (
            <p className="mt-4 text-sm text-amber-700">
              A refund is in progress for this order.
            </p>
          )}
        </Card>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <Button to="/inbox" variant="secondary">
          Message the shop
        </Button>
        <Link
          to="/profile"
          className="inline-flex items-center justify-center h-11 px-5 text-sm font-semibold text-brand-700 hover:underline"
        >
          Back to my orders
        </Link>
      </div>

      {/* Review modal */}
      <Modal
        open={open}
        onClose={() => {
          if (!submittingReview) setOpen(false);
        }}
        title="Write a review"
      >
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-ink-100">
          <Thumb item={selectedItem} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-900">
              {selectedItem?.name || "Product"}
            </p>
            <p className="text-sm text-ink-500">
              {formatCurrency(selectedItem?.discountPrice)} ×{" "}
              {selectedItem?.qty ?? 1}
            </p>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-ink-700 mb-2">
            Your rating <span className="text-accent-600">*</span>
          </legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i)}
                aria-label={`${i} star${i === 1 ? "" : "s"}`}
                aria-pressed={rating === i}
                className="p-1 rounded-lg hover:bg-ink-100 transition"
              >
                {rating >= i ? (
                  <AiFillStar size={26} color="rgb(246,186,0)" aria-hidden="true" />
                ) : (
                  <AiOutlineStar size={26} color="rgb(203,213,225)" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </fieldset>

        <Textarea
          className="mt-5"
          label="Comment"
          hint="Optional — tell other shoppers how it went."
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the product?"
        />

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(false)}
            disabled={submittingReview}
          >
            Cancel
          </Button>
          <Button
            type="button"
            loading={submittingReview}
            onClick={reviewHandler}
          >
            {submittingReview ? "Submitting…" : "Submit review"}
          </Button>
        </div>
      </Modal>

      {/* Refund confirmation */}
      <Modal
        open={refundOpen}
        onClose={() => {
          if (!refunding) setRefundOpen(false);
        }}
        title="Request a refund?"
      >
        <p className="text-sm text-ink-600">
          The shop will review your request and get back to you. You can follow
          its progress under “Refunds” in your account.
        </p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRefundOpen(false)}
            disabled={refunding}
          >
            Not now
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={refunding}
            onClick={RefundHandler}
          >
            {refunding ? "Sending…" : "Request refund"}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

/** Product thumbnail — `images` can be missing or empty on an older order. */
const Thumb = ({ item }) => {
  const [broken, setBroken] = useState(false);
  const url = item?.images?.[0]?.url;

  if (!url || broken) {
    return (
      <div
        className="w-20 h-20 rounded-xl bg-ink-100 text-ink-400 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <FiShoppingBag size={22} />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={item?.name ? `${item.name} thumbnail` : "Product thumbnail"}
      onError={() => setBroken(true)}
      className="w-20 h-20 rounded-xl object-cover border border-ink-200/70 shrink-0"
    />
  );
};

export default OrderDetails;
