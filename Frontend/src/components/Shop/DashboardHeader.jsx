import React from "react";
import { AiOutlineGift } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
import { BiMessageSquareDetail } from "react-icons/bi";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Avatar } from "./dashboardUi";
import { toggleDrawer } from "./dashboardDrawer";

const QUICK_LINKS = [
  { to: "/dashboard-coupons", label: "Discount codes", Icon: AiOutlineGift },
  { to: "/dashboard-events", label: "Events", Icon: MdOutlineLocalOffer },
  { to: "/dashboard-products", label: "Products", Icon: FiShoppingBag },
  { to: "/dashboard-orders", label: "Orders", Icon: FiPackage },
  { to: "/dashboard-messages", label: "Inbox", Icon: BiMessageSquareDetail },
];

const DashboardHeader = () => {
  // `seller` is null until `loadSeller` resolves — reading `seller.avatar.url`
  // here used to crash the whole dashboard on a hard refresh.
  const { seller } = useSelector((state) => state.seller);

  return (
    <header className="w-full h-[72px] bg-white/90 backdrop-blur border-b border-ink-200/70 sticky top-0 z-[120] flex items-center justify-between gap-3 px-4 sm:px-6">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={toggleDrawer}
          aria-label="Open navigation"
          className="lg:hidden w-10 h-10 rounded-xl text-ink-600 hover:bg-ink-100 transition flex items-center justify-center shrink-0"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 min-w-0"
          aria-label="Seller dashboard home"
        >
          <span
            className="w-9 h-9 rounded-xl bg-brand-600 text-white font-display font-bold flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            S
          </span>
          <span className="font-display font-semibold text-ink-900 truncate hidden sm:block">
            {seller?.name || "Seller Studio"}
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-1">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            aria-label={link.label}
            title={link.label}
            className="hidden md:flex w-10 h-10 rounded-xl text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition items-center justify-center"
          >
            <link.Icon size={20} aria-hidden="true" />
          </Link>
        ))}

        <Link
          to={seller?._id ? `/shop/${seller._id}` : "/dashboard"}
          className="ml-1 rounded-full ring-2 ring-transparent hover:ring-brand-200 transition"
          aria-label="View your shop page"
          title={seller?.name ? `View ${seller.name}` : "View your shop"}
        >
          <Avatar src={seller?.avatar?.url} name={seller?.name} size={40} />
        </Link>
      </div>
    </header>
  );
};

export default DashboardHeader;
