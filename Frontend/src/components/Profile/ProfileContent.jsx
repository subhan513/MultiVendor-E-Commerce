import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Country, State } from "country-state-city";
import {
  AiOutlineCamera,
  AiOutlineCreditCard,
  AiOutlineDelete,
} from "react-icons/ai";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "react-icons/hi";
import { MdOutlineTrackChanges } from "react-icons/md";
import { TbAddressBook } from "react-icons/tb";
import { FiArrowRight } from "react-icons/fi";
import { server } from "../../server";
import {
  deleteUserAddress,
  loadUser,
  UpdateUserAddress,
  UpdateUserInformation,
} from "../../redux/actions/user";
import { getAllOrders } from "../../redux/actions/order";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PasswordToggle,
  SectionHeading,
  Select,
  Skeleton,
  cx,
} from "../ui";

/* ------------------------------------------------------------------ utils */

/**
 * Order statuses in the order the backend moves through them. Kept byte-for-byte
 * identical to `Backend/controllers/order.js` and the seller dashboard
 * (historical misspellings included) — these strings are the wire contract.
 */
export const FULFILMENT_FLOW = [
  "Processing",
  "Transform to Deleivery Partner",
  "Shipping",
  "Recevied",
  "On the Way",
  "Delivered",
];

export const REFUND_STATUSES = [
  "ProcessingRefund",
  "Processing refund",
  "Refund Success",
];

export const statusTone = (status) => {
  if (!status) return "neutral";
  if (status === "Delivered" || status === "Refund Success") return "success";
  if (REFUND_STATUSES.includes(status)) return "warning";
  return "brand";
};

export const formatCurrency = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "US$0.00";
  return `US$${n.toFixed(2)}`;
};

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
};

/* ---------------------------------------------------------- ProfileContent */

const ProfileContent = ({ active }) => {
  const panels = {
    1: <ProfileDetails />,
    2: <OrdersPanel />,
    3: <RefundsPanel />,
    5: <TrackOrdersPanel />,
    6: <ChangePassword />,
    7: <AddressBook />,
    9: <PaymentMethods />,
  };

  return (
    <div
      className="w-full min-w-0"
      role="tabpanel"
      id={`profile-panel-${active}`}
      aria-labelledby={`profile-tab-${active}`}
    >
      {panels[active] || <ProfileDetails />}
    </div>
  );
};

/* ----------------------------------------------------------- 1. My profile */

const ProfileDetails = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const { user } = useSelector((state) => state.user);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  // Hydrate once the user arrives. On a hard refresh this renders before
  // `loadUser` resolves, so seeding state from `user` at mount alone left the
  // form permanently blank.
  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setEmail(user.email ?? "");
    setPhoneNumber(user.phoneNumber != null ? String(user.phoneNumber) : "");
  }, [user]);

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = "Please enter your full name.";
    if (!email.trim()) next.email = "Please enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      next.email = "That email address doesn't look right.";
    if (!password) next.password = "Enter your password to confirm the change.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    try {
      await dispatch(
        UpdateUserInformation(name.trim(), email.trim(), phoneNumber, password),
      );
      // The thunk reports through the store rather than throwing.
      const state = store.getState().user;
      if (state.UpdateSucess) {
        toast.success("Your profile has been updated.");
        setPassword("");
      } else {
        toast.error(state.error || "Could not update your profile.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update your profile."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    // Reset the input so picking the same file twice still fires onChange.
    e.target.value = "";
    if (!file) return;

    if (!file.type?.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      await axios.put(`${server}/user/update-avatar`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });
      toast.success("Profile picture updated.");
      // Refresh from the store instead of reloading the whole page.
      dispatch(loadUser());
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not upload that picture. Please try again.",
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  if (!user) return <PanelSkeleton rows={4} />;

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Profile details"
        subtitle="Update the name, email and phone number we use for your orders."
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-7 mb-7 border-b border-ink-100">
        <div className="relative w-fit mx-auto sm:mx-0">
          <ProfileAvatar user={user} />
          <input
            type="file"
            id="profile-avatar"
            accept="image/*"
            onChange={handleImage}
            className="sr-only"
            disabled={uploading}
          />
          <label
            htmlFor="profile-avatar"
            aria-label="Upload a new profile picture"
            title="Upload a new profile picture"
            className={cx(
              "absolute bottom-1 right-1 w-9 h-9 rounded-full bg-white border border-ink-200",
              "shadow-card flex items-center justify-center cursor-pointer transition",
              "hover:bg-ink-50 focus-within:ring-4 focus-within:ring-brand-500/20",
              uploading && "opacity-60 pointer-events-none",
            )}
          >
            <AiOutlineCamera size={18} aria-hidden="true" />
          </label>
        </div>

        <div className="text-center sm:text-left">
          <p className="text-lg font-semibold text-ink-900">
            {user.name || "Your account"}
          </p>
          <p className="text-sm text-ink-500">{user.email || "—"}</p>
          <p className="text-xs text-ink-400 mt-1">
            {uploading ? "Uploading…" : "JPG or PNG, a few megabytes at most."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full name"
            value={name}
            required
            autoComplete="name"
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            value={email}
            required
            autoComplete="email"
            error={errors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={phoneNumber}
            autoComplete="tel"
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
          <Input
            label="Current password"
            type={showPassword ? "text" : "password"}
            value={password}
            required
            autoComplete="current-password"
            error={errors.password}
            hint="We ask for your password to confirm it's really you."
            onChange={(e) => setPassword(e.target.value)}
            rightSlot={
              <PasswordToggle
                visible={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
              />
            }
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            loading={submitting}
            className="w-full sm:w-auto"
          >
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
};

const ProfileAvatar = ({ user }) => {
  const [broken, setBroken] = useState(false);
  const url = user?.avatar?.url;
  const initial = (user?.name || "?").trim().charAt(0).toUpperCase() || "?";

  if (!url || broken) {
    return (
      <div
        className="w-[120px] h-[120px] rounded-full bg-brand-600 text-white text-4xl font-semibold flex items-center justify-center ring-4 ring-brand-50"
        aria-hidden="true"
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={`${user?.name || "Your"} profile picture`}
      onError={() => setBroken(true)}
      className="w-[120px] h-[120px] rounded-full object-cover ring-4 ring-brand-50"
    />
  );
};

/* ------------------------------------------------------------ order panels */

/** One hook so every order panel fetches on mount, including on a direct visit. */
const useUserOrders = () => {
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const userId = user?._id;
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setRequested(true);
    dispatch(getAllOrders(userId));
  }, [dispatch, userId]);

  return {
    orders: Array.isArray(orders) ? orders : [],
    // Treat "no user yet" and "not asked yet" as loading, so a signed-in
    // customer never sees an empty state flash on the first paint or while
    // the session is still being restored.
    loading: isLoading || !userId || !requested,
    error,
  };
};

const OrderList = ({
  orders,
  loading,
  emptyState,
  linkFor,
  actionLabel,
  actionIcon,
}) => {
  if (loading) return <PanelSkeleton rows={4} />;
  if (orders.length === 0) return emptyState;

  return (
    <>
      {/* Mobile: cards. A data grid is unreadable at 360px. */}
      <ul className="space-y-3 md:hidden">
        {orders.map((order) => (
          <li
            key={order._id}
            className="rounded-xl border border-ink-200/70 bg-white p-4 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-ink-500">Order</p>
                <p className="font-semibold text-ink-900 truncate">
                  #{String(order._id || "").slice(0, 8)}
                </p>
              </div>
              <Badge tone={statusTone(order.status)}>
                {order.status || "Unknown"}
              </Badge>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-ink-500 text-xs">Items</dt>
                <dd className="text-ink-800 font-medium">
                  {order.cart?.length ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-ink-500 text-xs">Total</dt>
                <dd className="text-ink-800 font-medium">
                  {formatCurrency(order.totalPrice)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-ink-500 text-xs">Placed</dt>
                <dd className="text-ink-800">{formatDate(order.createdAt)}</dd>
              </div>
            </dl>
            <Button
              to={linkFor(order)}
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-4"
              rightIcon={actionIcon}
            >
              {actionLabel}
            </Button>
          </li>
        ))}
      </ul>

      {/* Desktop: a real table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-ink-200/70">
        <table className="w-full text-sm">
          <caption className="sr-only">Your orders</caption>
          <thead className="bg-ink-50 text-ink-600">
            <tr>
              <th scope="col" className="text-left font-semibold px-4 py-3">
                Order ID
              </th>
              <th scope="col" className="text-left font-semibold px-4 py-3">
                Status
              </th>
              <th scope="col" className="text-left font-semibold px-4 py-3">
                Placed
              </th>
              <th scope="col" className="text-right font-semibold px-4 py-3">
                Items
              </th>
              <th scope="col" className="text-right font-semibold px-4 py-3">
                Total
              </th>
              <th scope="col" className="text-right font-semibold px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 bg-white">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-ink-50/60 transition">
                <td className="px-4 py-3 font-medium text-ink-900">
                  #{String(order._id || "").slice(0, 8)}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={statusTone(order.status)}>
                    {order.status || "Unknown"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-ink-600">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-4 py-3 text-right text-ink-700">
                  {order.cart?.length ?? 0}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-ink-900">
                  {formatCurrency(order.totalPrice)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    to={linkFor(order)}
                    variant="ghost"
                    size="sm"
                    aria-label={`${actionLabel} for order ${String(order._id || "").slice(0, 8)}`}
                  >
                    {actionLabel}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

const OrdersPanel = () => {
  const { orders, loading } = useUserOrders();

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="My orders"
        subtitle={
          loading
            ? "Loading your orders…"
            : `${orders.length} order${orders.length === 1 ? "" : "s"} so far`
        }
      />
      <OrderList
        orders={orders}
        loading={loading}
        linkFor={(order) => `/user/order/${order._id}`}
        actionLabel="View details"
        actionIcon={<FiArrowRight aria-hidden="true" />}
        emptyState={
          <EmptyState
            icon={<HiOutlineShoppingBag size={28} aria-hidden="true" />}
            title="No orders yet"
            description="Once you place an order it will appear here with its live delivery status."
            action={<Button to="/products">Start shopping</Button>}
          />
        }
      />
    </Card>
  );
};

const RefundsPanel = () => {
  const { orders, loading } = useUserOrders();
  const refunds = useMemo(
    () => orders.filter((order) => REFUND_STATUSES.includes(order.status)),
    [orders],
  );

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Refunds"
        subtitle="Orders you have asked us to refund, and where each one has got to."
      />
      <OrderList
        orders={refunds}
        loading={loading}
        linkFor={(order) => `/user/order/${order._id}`}
        actionLabel="View details"
        actionIcon={<FiArrowRight aria-hidden="true" />}
        emptyState={
          <EmptyState
            icon={<HiOutlineReceiptRefund size={28} aria-hidden="true" />}
            title="No refunds in progress"
            description="You can request a refund from an order's detail page once it has been delivered."
            action={<Button to="/products">Browse products</Button>}
          />
        }
      />
    </Card>
  );
};

const TrackOrdersPanel = () => {
  const { orders, loading } = useUserOrders();
  const inFlight = useMemo(
    () => orders.filter((order) => order.status !== "Delivered"),
    [orders],
  );

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Track your orders"
        subtitle="Follow anything that is still on its way to you."
      />
      <OrderList
        orders={inFlight.length > 0 ? inFlight : orders}
        loading={loading}
        linkFor={(order) => `/user/track/order/${order._id}`}
        actionLabel="Track order"
        actionIcon={<MdOutlineTrackChanges aria-hidden="true" />}
        emptyState={
          <EmptyState
            icon={<MdOutlineTrackChanges size={28} aria-hidden="true" />}
            title="Nothing to track"
            description="Orders you place will show their delivery progress here."
            action={<Button to="/products">Start shopping</Button>}
          />
        }
      />
    </Card>
  );
};

/* --------------------------------------------------------- 6. Password form */

const ChangePassword = () => {
  const [OldPassword, setOldPassword] = useState("");
  const [NewPassword, setNewPassword] = useState("");
  const [ConfirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState({
    old: false,
    next: false,
    confirm: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!OldPassword) next.OldPassword = "Enter your current password.";
    if (!NewPassword) next.NewPassword = "Enter a new password.";
    else if (NewPassword.length < 6)
      next.NewPassword = "Use at least 6 characters.";
    else if (NewPassword === OldPassword)
      next.NewPassword = "Your new password must be different.";
    if (ConfirmPassword !== NewPassword)
      next.ConfirmPassword = "Both passwords must match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const PassWordChangeHandler = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    try {
      const res = await axios.put(
        `${server}/user/update-user-password`,
        { OldPassword, NewPassword, ConfirmPassword },
        { withCredentials: true },
      );
      toast.success(res?.data?.message || "Your password has been changed.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not change your password. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Change password"
        subtitle="Pick something you don't use anywhere else."
      />
      <form
        onSubmit={PassWordChangeHandler}
        noValidate
        className="max-w-md space-y-4"
      >
        <Input
          label="Current password"
          type={visible.old ? "text" : "password"}
          value={OldPassword}
          autoComplete="current-password"
          error={errors.OldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          rightSlot={
            <PasswordToggle
              visible={visible.old}
              onToggle={() => setVisible((v) => ({ ...v, old: !v.old }))}
            />
          }
        />
        <Input
          label="New password"
          type={visible.next ? "text" : "password"}
          value={NewPassword}
          autoComplete="new-password"
          error={errors.NewPassword}
          hint="At least 6 characters."
          onChange={(e) => setNewPassword(e.target.value)}
          rightSlot={
            <PasswordToggle
              visible={visible.next}
              onToggle={() => setVisible((v) => ({ ...v, next: !v.next }))}
            />
          }
        />
        <Input
          label="Confirm new password"
          type={visible.confirm ? "text" : "password"}
          value={ConfirmPassword}
          autoComplete="new-password"
          error={errors.ConfirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          rightSlot={
            <PasswordToggle
              visible={visible.confirm}
              onToggle={() =>
                setVisible((v) => ({ ...v, confirm: !v.confirm }))
              }
            />
          }
        />
        <Button type="submit" loading={submitting} fullWidth>
          {submitting ? "Updating…" : "Update password"}
        </Button>
      </form>
    </Card>
  );
};

/* ---------------------------------------------------------- 7. Address book */

const ADDRESS_TYPES = [
  { name: "Default" },
  { name: "Home" },
  { name: "Office" },
];

const AddressBook = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const { user, loading } = useSelector((state) => state.user);

  const [open, setOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errors, setErrors] = useState({});

  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setzipCode] = useState("");
  const [address1, setaddress1] = useState("");
  const [address2, setaddress2] = useState("");
  const [addressType, setAddressType] = useState("");

  const countries = useMemo(() => Country.getAllCountries() || [], []);
  // Choosing a country must actually narrow the region list.
  const states = useMemo(
    () => (country ? State.getStatesOfCountry(country) || [] : []),
    [country],
  );

  const addresses = Array.isArray(user?.addresses) ? user.addresses : [];

  const resetForm = () => {
    setCountry("");
    setCity("");
    setaddress1("");
    setaddress2("");
    setzipCode("");
    setAddressType("");
    setErrors({});
  };

  const closeModal = () => {
    if (submitting) return;
    setOpen(false);
    resetForm();
  };

  const validate = () => {
    const next = {};
    if (!country) next.country = "Choose a country.";
    if (!city) next.city = "Choose a state or region.";
    if (!address1.trim()) next.address1 = "Enter the street address.";
    if (!String(zipCode).trim()) next.zipCode = "Enter a zip or postal code.";
    if (!addressType) next.addressType = "Choose a label for this address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    try {
      await dispatch(
        UpdateUserAddress(
          country,
          city,
          address1.trim(),
          address2.trim(),
          addressType,
          zipCode,
        ),
      );
      const state = store.getState().user;
      if (state.success) {
        toast.success("Address saved.");
        setOpen(false);
        resetForm();
      } else {
        toast.error(state.error || "Could not save that address.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save that address."));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await dispatch(deleteUserAddress(pendingDelete._id));
      const state = store.getState().user;
      if (state.error) toast.error(state.error);
      else toast.success(state.Addressmessage || "Address removed.");
      setPendingDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not remove that address."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Address book"
        subtitle="Saved addresses make checkout a one-tap job."
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            Add new address
          </Button>
        }
      />

      {loading && addresses.length === 0 ? (
        <PanelSkeleton rows={3} />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<TbAddressBook size={28} aria-hidden="true" />}
          title="No saved addresses"
          description="Add a delivery address now and it will be ready to pick at checkout."
          action={
            <Button onClick={() => setOpen(true)}>Add your first address</Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {addresses.map((item) => (
            <li
              key={item._id || `${item.address1}-${item.zipCode}`}
              className="rounded-xl border border-ink-200/70 bg-white p-4 shadow-soft flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Badge tone="brand">{item.addressType || "Address"}</Badge>
                  {item.zipCode ? (
                    <span className="text-xs text-ink-500">{item.zipCode}</span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-ink-800">
                  {[item.address1, item.address2].filter(Boolean).join(", ") ||
                    "—"}
                </p>
                <p className="text-xs text-ink-500 mt-0.5">
                  {[
                    State.getStateByCodeAndCountry(item.city, item.country)
                      ?.name || item.city,
                    Country.getCountryByCode(item.country)?.name ||
                      item.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
                {user?.phoneNumber ? (
                  <p className="text-xs text-ink-500 mt-0.5">
                    {user.phoneNumber}
                  </p>
                ) : null}
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove the ${item.addressType || "saved"} address`}
                onClick={() => setPendingDelete(item)}
                className="text-rose-600 hover:bg-rose-50 self-start sm:self-auto"
                leftIcon={<AiOutlineDelete size={18} aria-hidden="true" />}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      {/* Add address */}
      <Modal open={open} onClose={closeModal} title="Add a new address">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Select
            label="Country"
            required
            value={country}
            error={errors.country}
            onChange={(e) => {
              setCountry(e.target.value);
              setCity(""); // the old region no longer belongs to this country
            }}
          >
            <option value="">Choose a country</option>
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
                  ? "Choose a state or region"
                  : "No regions listed for this country"
                : "Choose a country first"}
            </option>
            {states.map((item) => (
              <option key={item.isoCode} value={item.isoCode}>
                {item.name}
              </option>
            ))}
          </Select>

          <Input
            label="Address line 1"
            required
            value={address1}
            error={errors.address1}
            autoComplete="address-line1"
            onChange={(e) => setaddress1(e.target.value)}
          />
          <Input
            label="Address line 2"
            value={address2}
            hint="Apartment, suite or landmark — optional."
            autoComplete="address-line2"
            onChange={(e) => setaddress2(e.target.value)}
          />
          <Input
            label="Zip / postal code"
            required
            inputMode="numeric"
            value={zipCode}
            error={errors.zipCode}
            autoComplete="postal-code"
            onChange={(e) => setzipCode(e.target.value)}
          />
          <Select
            label="Label"
            required
            value={addressType}
            error={errors.addressType}
            onChange={(e) => setAddressType(e.target.value)}
          >
            <option value="">Choose a label</option>
            {ADDRESS_TYPES.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </Select>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? "Saving…" : "Save address"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Remove confirmation — the shared Modal, never window.confirm */}
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
        title="Remove this address?"
      >
        <p className="text-sm text-ink-600">
          {pendingDelete
            ? `“${pendingDelete.addressType || "This address"}” will be removed from your address book. You can always add it again.`
            : ""}
        </p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPendingDelete(null)}
            disabled={deleting}
          >
            Keep it
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={deleting}
            onClick={confirmDelete}
          >
            {deleting ? "Removing…" : "Remove address"}
          </Button>
        </div>
      </Modal>
    </Card>
  );
};

/* ------------------------------------------------------- 9. Payment methods */

const PaymentMethods = () => {
  const { orders, loading } = useUserOrders();
  const used = useMemo(() => {
    const seen = new Map();
    orders.forEach((order) => {
      const type = order?.paymentInfo?.type;
      if (!type) return;
      seen.set(type, (seen.get(type) || 0) + 1);
    });
    return [...seen.entries()];
  }, [orders]);

  return (
    <Card className="p-5 sm:p-7">
      <SectionHeading
        title="Payment methods"
        subtitle="How you have paid before. Card details are never stored on this site."
      />
      {loading ? (
        <PanelSkeleton rows={2} />
      ) : used.length === 0 ? (
        <EmptyState
          icon={<AiOutlineCreditCard size={28} aria-hidden="true" />}
          title="No payments yet"
          description="Card and cash-on-delivery options are offered at checkout, so there is nothing to set up in advance."
          action={<Button to="/products">Find something to buy</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {used.map(([type, count]) => (
            <li
              key={type}
              className="rounded-xl border border-ink-200/70 bg-white p-4 shadow-soft flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <AiOutlineCreditCard size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">{type}</p>
                <p className="text-xs text-ink-500">
                  Used on {count} order{count === 1 ? "" : "s"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-xs text-ink-500">
        Need an invoice?{" "}
        <Link to="/inbox" className="text-brand-700 font-medium hover:underline">
          Message the shop
        </Link>{" "}
        and they will send one over.
      </p>
    </Card>
  );
};

/* --------------------------------------------------------------- skeletons */

const PanelSkeleton = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="rounded-xl border border-ink-200/70 bg-white p-4 flex items-center gap-4"
      >
        <Skeleton className="w-11 h-11 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
        <Skeleton className="h-8 w-20 shrink-0" />
      </div>
    ))}
  </div>
);

export default ProfileContent;
