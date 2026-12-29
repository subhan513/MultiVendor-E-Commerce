import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";
import { HiOutlineUserGroup } from "react-icons/hi";
import { BsHandbag, BsShop } from "react-icons/bs";
import { CiMoneyBill } from "react-icons/ci";
import { Badge } from "../../../components/ui";
import { Avatar } from "../../../components/Shop/dashboardUi";
import { toggleDrawer } from "../../../components/Shop/dashboardDrawer";

const QUICK_LINKS = [
  { to: "/admin-orders", label: "Orders", Icon: FiShoppingBag },
  { to: "/admin-sellers", label: "Sellers", Icon: BsShop },
  { to: "/admin-users", label: "Users", Icon: HiOutlineUserGroup },
  { to: "/admin-products", label: "Products", Icon: BsHandbag },
  {
    to: "/admin-withdraw-request",
    label: "Withdraw requests",
    Icon: CiMoneyBill,
  },
];

const AdminHeader = () => {
  // `user` is null until `loadUser` resolves, so every read is optional.
  const { user } = useSelector((state) => state.user);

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
          to="/admin/dashboard"
          className="flex items-center gap-2.5 min-w-0"
          aria-label="Admin dashboard home"
        >
          <span
            className="w-9 h-9 rounded-xl bg-ink-900 text-white font-display font-bold flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            A
          </span>
          <span className="font-display font-semibold text-ink-900 hidden sm:block">
            Admin console
          </span>
        </Link>

        <Badge tone="brand" className="hidden md:inline-flex ml-1">
          Platform
        </Badge>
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
          to="/profile"
          className="ml-1 rounded-full ring-2 ring-transparent hover:ring-brand-200 transition"
          aria-label="Your profile"
          title={user?.name ? `Signed in as ${user.name}` : "Your profile"}
        >
          <Avatar src={user?.avatar?.url} name={user?.name} size={40} />
        </Link>
      </div>
    </header>
  );
};

export default AdminHeader;
