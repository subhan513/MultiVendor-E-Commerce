import React, { useState } from "react";
import { AiOutlineCreditCard, AiOutlineLogin, AiOutlineMessage } from "react-icons/ai";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { RxPerson } from "react-icons/rx";
import {
  MdOutlineAdminPanelSettings,
  MdOutlinePassword,
  MdOutlineTrackChanges,
} from "react-icons/md";
import { TbAddressBook } from "react-icons/tb";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../redux/actions/user";
import { cx } from "../ui";

/**
 * Account navigation.
 *
 * Desktop: a vertical rail inside a card.
 * Mobile: a horizontally scrollable tab strip — the previous icon-only column
 * gave no hint of what each icon did and was nearly unusable on a phone.
 *
 * The numeric `active` ids are a cross-boundary contract with ProfileContent,
 * so they must not be renumbered.
 */
const TABS = [
  { id: 1, label: "Profile", icon: RxPerson },
  { id: 2, label: "Orders", icon: HiOutlineShoppingBag },
  { id: 3, label: "Refunds", icon: HiOutlineReceiptRefund },
  { id: 4, label: "Inbox", icon: AiOutlineMessage, to: "/inbox" },
  { id: 5, label: "Track order", icon: MdOutlineTrackChanges },
  { id: 9, label: "Payment methods", icon: AiOutlineCreditCard },
  { id: 7, label: "Address book", icon: TbAddressBook },
  { id: 6, label: "Change password", icon: MdOutlinePassword },
];

const ProfileSidebar = ({ setActive, active }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSelect = (tab) => {
    setActive(tab.id);
    if (tab.to) navigate(tab.to);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await dispatch(logoutUser());
      toast.success("You have been signed out.");
      navigate("/login");
    } catch {
      // logoutUser swallows its own errors into redux; this only guards against
      // an unexpected throw so the button never stays stuck in a pending state.
      toast.error("Could not sign you out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const isAdmin = user?.role === "Admin";

  const itemClasses = (selected) =>
    cx(
      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition w-full text-left",
      "focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20",
      selected
        ? "bg-brand-50 text-brand-700 shadow-soft"
        : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
    );

  return (
    <nav
      aria-label="Account sections"
      className="bg-white rounded-2xl border border-ink-200/70 shadow-card p-3 md:p-4"
    >
      {/* Who am I — anchors the panel on both breakpoints */}
      <div className="hidden md:flex items-center gap-3 px-2 pb-4 mb-2 border-b border-ink-100">
        <Avatar user={user} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink-900 truncate">
            {user?.name || "Your account"}
          </p>
          <p className="text-xs text-ink-500 truncate">{user?.email || ""}</p>
        </div>
      </div>

      <div
        className={cx(
          // Mobile: one scrollable row. Desktop: a stacked rail.
          "flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible scrollbar-none",
          "-mx-1 px-1 md:mx-0 md:px-0",
        )}
      >
        {/*
          `contents` keeps the tabs in the flex row above while giving them a
          proper tablist parent — a tablist must only contain tabs, so the
          admin link and log-out button sit outside it.
        */}
        <div
          role="tablist"
          aria-label="Account sections"
          aria-orientation="vertical"
          className="contents"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`profile-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`profile-panel-${tab.id}`}
                onClick={() => handleSelect(tab)}
                className={cx(itemClasses(selected), "shrink-0 md:shrink")}
              >
                <Icon size={19} aria-hidden="true" className="shrink-0" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className={cx(itemClasses(false), "shrink-0 md:shrink")}
          >
            <MdOutlineAdminPanelSettings size={19} aria-hidden="true" />
            <span className="whitespace-nowrap">Admin dashboard</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Log out of your account"
          className={cx(
            itemClasses(false),
            "shrink-0 md:shrink md:mt-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700",
            loggingOut && "opacity-60 pointer-events-none",
          )}
        >
          <AiOutlineLogin size={19} aria-hidden="true" />
          <span className="whitespace-nowrap">
            {loggingOut ? "Signing out…" : "Log out"}
          </span>
        </button>
      </div>
    </nav>
  );
};

/** Avatar with an initial fallback: `user.avatar` can be missing entirely. */
const Avatar = ({ user }) => {
  const [broken, setBroken] = useState(false);
  const url = user?.avatar?.url;
  const initial = (user?.name || "?").trim().charAt(0).toUpperCase() || "?";

  if (!url || broken) {
    return (
      <div
        className="w-10 h-10 rounded-full bg-brand-600 text-white text-sm font-semibold flex items-center justify-center shrink-0"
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
      className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-white shadow-soft"
    />
  );
};

export default ProfileSidebar;
