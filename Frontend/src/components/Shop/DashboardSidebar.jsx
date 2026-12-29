import React, { useEffect, useRef } from "react";
import { AiOutlineFolderAdd, AiOutlineGift } from "react-icons/ai";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { MdOutlineLocalOffer } from "react-icons/md";
import { BiMessageSquareDetail } from "react-icons/bi";
import { RxDashboard } from "react-icons/rx";
import { VscNewFile } from "react-icons/vsc";
import { CiMoneyBill, CiSettings } from "react-icons/ci";
import { HiOutlineReceiptRefund } from "react-icons/hi";
import { Link, useLocation } from "react-router-dom";
import { cx } from "../ui";
import { closeDrawer, useDrawerOpen } from "./dashboardDrawer";

/**
 * The nav order doubles as the legacy `active` index (1-based), so callers
 * that still pass `active={5}` keep highlighting the same item.
 */
const SELLER_NAV = [
  { to: "/dashboard", label: "Dashboard", Icon: RxDashboard },
  { to: "/dashboard-orders", label: "All Orders", Icon: FiShoppingBag },
  { to: "/dashboard-products", label: "All Products", Icon: FiPackage },
  {
    to: "/dashboard-create-product",
    label: "Create Product",
    Icon: AiOutlineFolderAdd,
  },
  { to: "/dashboard-events", label: "All Events", Icon: MdOutlineLocalOffer },
  { to: "/dashboard-create-event", label: "Create Event", Icon: VscNewFile },
  {
    to: "/dashboard-withdraw-money",
    label: "Withdraw Money",
    Icon: CiMoneyBill,
  },
  {
    to: "/dashboard-messages",
    label: "Shop Inbox",
    Icon: BiMessageSquareDetail,
  },
  { to: "/dashboard-coupons", label: "Discount Codes", Icon: AiOutlineGift },
  {
    to: "/dashboard-refunds",
    label: "All Refunds",
    Icon: HiOutlineReceiptRefund,
  },
  { to: "/settings", label: "Settings", Icon: CiSettings },
];

const NavItems = ({ activeIndex, onNavigate }) => (
  <nav aria-label="Seller dashboard" className="p-3 space-y-1">
    {SELLER_NAV.map((item, index) => {
      const isActive = activeIndex === index + 1;
      return (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          aria-current={isActive ? "page" : undefined}
          className={cx(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl transition group",
            isActive
              ? "bg-brand-50 text-brand-700 font-semibold shadow-soft"
              : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
          )}
        >
          <item.Icon
            size={20}
            className={cx(
              "shrink-0",
              isActive ? "text-brand-600" : "text-ink-400 group-hover:text-ink-600",
            )}
            aria-hidden="true"
          />
          <span className="text-sm truncate">{item.label}</span>
        </Link>
      );
    })}
  </nav>
);

/**
 * Fixed rail on desktop, overlay drawer on mobile.
 *
 * The active item is derived from the current route, and falls back to the
 * legacy `active` prop when the route is not in the nav list (for example the
 * order-detail screen, which highlights "All Orders").
 */
const DashboardSidebar = ({ active }) => {
  const { pathname } = useLocation();
  const open = useDrawerOpen();
  const panelRef = useRef(null);

  const routeIndex = SELLER_NAV.findIndex(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  const activeIndex = routeIndex >= 0 ? routeIndex + 1 : Number(active) || 0;

  // Close the drawer whenever the route changes, so a tap never leaves the
  // overlay covering the page it just navigated to.
  useEffect(() => {
    closeDrawer();
  }, [pathname]);

  // Escape to close + body scroll lock while the drawer is open.
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeDrawer();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-ink-200/70 bg-white">
        <div className="sticky top-[72px] max-h-[calc(100vh-72px)] overflow-y-auto scrollbar-none">
          <NavItems activeIndex={activeIndex} />
        </div>
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-[150]">
          <div
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm animate-fade-in"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-white shadow-float overflow-y-auto animate-fade-in focus:outline-none"
          >
            <div className="flex items-center justify-between px-4 h-[64px] border-b border-ink-200/70">
              <span className="font-display font-semibold text-ink-900">
                Seller menu
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation"
                className="w-9 h-9 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition flex items-center justify-center"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <NavItems activeIndex={activeIndex} onNavigate={closeDrawer} />
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardSidebar;
