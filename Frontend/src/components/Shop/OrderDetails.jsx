import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BsFillBagFill } from "react-icons/bs";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "../../server";
import { getAllSellerOrders } from "../../redux/actions/order";
import { getApiErrorMessage } from "../../utils/apiError";
import { Button, Card, EmptyState, Select, Skeleton } from "../ui";
import {
  StatusBadge,
  Thumb,
} from "./dashboardUi";
import { formatCurrency, formatDate } from "./dashboardFormat";

const FULFILMENT_FLOW = [
  "Processing",
  "Transform to Deleivery Partner",
  "Shipping",
  "Recevied",
  "On the Way",
  "Delivered",
];

const REFUND_FLOW = ["ProcessingRefund", "Refund Success"];

const OrderDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { ShopOrders, ShopLoading } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);

  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sellerId = seller?._id;

  useEffect(() => {
    if (!sellerId) return;
    dispatch(getAllSellerOrders(sellerId));
  }, [dispatch, sellerId]);

  const data = useMemo(() => {
    const orders = Array.isArray(ShopOrders) ? ShopOrders : [];
    return orders.find((item) => item?._id === id) || null;
  }, [ShopOrders, id]);

  const isRefundFlow = REFUND_FLOW.includes(data?.status);

  // Keep the dropdown in step with the order once it loads.
  useEffect(() => {
    if (data?.status) setStatus(data.status);
  }, [data?.status]);

  const statusOptions = useMemo(() => {
    const flow = isRefundFlow ? REFUND_FLOW : FULFILMENT_FLOW;
    const current = flow.indexOf(data?.status);
    return current >= 0 ? flow.slice(current) : flow;
  }, [data?.status, isRefundFlow]);

  const updateStatus = async () => {
    if (submitting || !data) return;
    if (!status) {
      toast.error("Choose a status first.");
      return;
    }
    if (status === data.status) {
      toast.info("That is already the current status.");
      return;
    }

    setSubmitting(true);
    const endpoint = isRefundFlow
      ? `${server}/order/refund-order-success/${id}`
      : `${server}/order/update-order-status/${id}`;

    try {
      const { data: response } = await axios.put(
        endpoint,
        { status },
        { withCredentials: true },
      );
      toast.success(response?.message?.trim() || `Order marked as ${status}.`);
      if (sellerId) dispatch(getAllSellerOrders(sellerId));
      navigate("/dashboard-orders");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Could not update this order's status."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) {
    return ShopLoading ? (
      <div className="space-y-4 max-w-4xl">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    ) : (
      <Card>
        <EmptyState
          icon={<BsFillBagFill size={24} />}
          title="Order not found"
          description="This order no longer exists, or it belongs to another shop."
          action={<Button to="/dashboard-orders">Back to all orders</Button>}
        />
      </Card>
    );
  }

  const cart = Array.isArray(data.cart) ? data.cart : [];
  const address = data.shippingAddress || {};
  const addressLines = [
    [address.address1, address.address2].filter(Boolean).join(" "),
    [address.city, address.zipCode].filter(Boolean).join(" "),
    address.country,
  ].filter(Boolean);

  return (
    <div className="space-y-5 max-w-5xl">
      <Card className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span
              className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"
              aria-hidden="true"
            >
              <BsFillBagFill size={20} />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-ink-900">
                Order{" "}
                <span className="font-mono text-base text-ink-500">
                  #{String(data._id || "").slice(-8)}
                </span>
              </h1>
              <p className="text-sm text-ink-500 mt-0.5">
                Placed {formatDate(data.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={data.status} />
            <Button to="/dashboard-orders" variant="secondary" size="sm">
              All orders
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-ink-200/70">
          <h2 className="text-base font-semibold text-ink-900">
            Items ({cart.length})
          </h2>
        </div>
        <ul className="divide-y divide-ink-200/70">
          {cart.map((item, index) => (
            <li
              key={item?._id || `${item?.name || "item"}-${index}`}
              className="flex items-center gap-4 px-5 py-4"
            >
              <Thumb
                src={item?.images?.[0]?.url}
                alt={item?.name}
                className="w-16 h-16 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <Link
                  to={item?._id ? `/product/${item._id}` : "#"}
                  className="font-medium text-ink-800 hover:text-brand-600 transition line-clamp-2-safe"
                >
                  {item?.name || "Product"}
                </Link>
                <p className="text-sm text-ink-500 mt-0.5">
                  {formatCurrency(item?.discountPrice)} × {item?.qty || 1}
                </p>
              </div>
              <p className="font-semibold text-ink-900 shrink-0">
                {formatCurrency(
                  (Number(item?.discountPrice) || 0) * (Number(item?.qty) || 1),
                )}
              </p>
            </li>
          ))}
          {cart.length === 0 && (
            <li className="px-5 py-6 text-sm text-ink-500">
              This order has no line items.
            </li>
          )}
        </ul>
        <div className="flex items-center justify-between px-5 py-4 bg-ink-50 border-t border-ink-200/70">
          <span className="text-sm font-medium text-ink-600">Order total</span>
          <span className="text-lg font-semibold text-ink-900">
            {formatCurrency(data.totalPrice)}
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink-900">
            Shipping address
          </h2>
          <div className="mt-3 space-y-1 text-sm text-ink-600">
            {addressLines.length > 0 ? (
              addressLines.map((line) => <p key={line}>{line}</p>)
            ) : (
              <p className="text-ink-400">No address on file.</p>
            )}
            {data.user?.phoneNumber && (
              <p className="pt-1">Phone: {data.user.phoneNumber}</p>
            )}
            {data.user?.name && <p>Customer: {data.user.name}</p>}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink-900">Payment</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">Status</dt>
              <dd>
                <StatusBadge status={data.paymentInfo?.status || "Pending"} />
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">Method</dt>
              <dd className="text-ink-800">
                {data.paymentInfo?.type || "Not recorded"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">Paid on</dt>
              <dd className="text-ink-800">{formatDate(data.paidAt)}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink-900">
          {isRefundFlow ? "Refund status" : "Fulfilment status"}
        </h2>
        <p className="text-sm text-ink-500 mt-0.5">
          {isRefundFlow
            ? "Approve the refund once the returned item has arrived."
            : "Move the order forward as it progresses. Customers see every change."}
        </p>
        <div className="mt-4 flex flex-col sm:flex-row sm:items-end gap-3">
          <Select
            label="Status"
            className="sm:w-[280px]"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
          <Button
            onClick={updateStatus}
            loading={submitting}
            disabled={status === data.status}
          >
            Update status
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default OrderDetails;
