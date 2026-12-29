import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { CgProfile } from "react-icons/cg";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { BiMenuAltLeft } from "react-icons/bi";
import { RxCross1 } from "react-icons/rx";

import styles from "../../styles/styles";
import { categoriesData } from "../../static/data.jsx";
import {
  catalogueProducts,
  onImageError,
  productImage,
} from "../Route/storefront";
import DropDownData from "./DropDownData.jsx";
import Navbar from "./Navbar.jsx";
import Cart from "../../Cart/Cart.jsx";
import Wishlist from "../../Wishlist/Wishlist.jsx";

/**
 * Search suggestions dropdown.
 *
 * Declared at module scope deliberately. It used to be defined inside `Header`,
 * which gives it a new component identity on every render — so React unmounted
 * and remounted the whole dropdown on each keystroke. That destroys and rebuilds
 * its DOM while the shopper is aiming at it, which is how a click on a result
 * lands on an element that no longer exists and appears to do nothing.
 */
const SearchResults = ({ results, query, onPick }) => (
  <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-xl border border-ink-200 shadow-float overflow-hidden animate-fade-in">
    {results.length === 0 ? (
      <p className="px-4 py-6 text-sm text-ink-500 text-center">
        No products match “{query}”.
      </p>
    ) : (
      <ul className="max-h-[320px] overflow-y-auto">
        {results.map((item) => (
          <li key={item._id}>
            <Link
              to={`/product/${item._id}`}
              onClick={onPick}
              className="flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50 transition"
            >
              <img
                src={productImage(item)}
                onError={onImageError}
                alt=""
                className="w-10 h-10 rounded-lg object-cover bg-ink-100 shrink-0"
                loading="lazy"
              />
              <span className="text-sm text-ink-800 line-clamp-1-safe">
                {item.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const Header = ({ activeHeading }) => {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { cartItems } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { allProducts } = useSelector((state) => state.product);

  const [searchTerm, setSearchTerm] = useState("");
  const [isSticky, setIsSticky] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigate = useNavigate();
  const searchBoxRef = useRef(null);
  const categoryRef = useRef(null);

  /**
   * Search results are derived from the query, not stored in state.
   *
   * The previous implementation kept a `SearchData` array plus a `Search`
   * boolean in state and reset them with a bare
   * `{SearchTerm.length === 0 && Search === true && setSearch(false)}`
   * expression inside the JSX — a setState during render, which React treats
   * as an error and which caused re-render loops and unresponsive clicks.
   * It also filtered against the *previous* `SearchTerm` because it read
   * state instead of the incoming value.
   */
  const searchResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return [];

    return catalogueProducts(allProducts)
      .filter((product) => product?.name?.toLowerCase().includes(query))
      .slice(0, 6);
  }, [searchTerm, allProducts]);

  const showResults = searchTerm.trim().length > 0;

  // One scroll listener for the component's lifetime. The original registered
  // a new listener on every single render and never removed any of them.
  useEffect(() => {
    const onScroll = () => setIsSticky(window.scrollY > 70);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the category dropdown and search results on an outside click.
  useEffect(() => {
    const onPointerDown = (event) => {
      if (
        categoryRef.current &&
        !categoryRef.current.contains(event.target)
      ) {
        setDropdown(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  // Escape closes whichever overlay is open.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setDropdown(false);
      setMobileNavOpen(false);
      setSearchTerm("");
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileNavOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileNavOpen]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/products?search=${encodeURIComponent(query)}`);
    setSearchTerm("");
  };

  const cartCount = cartItems?.length || 0;
  const wishlistCount = wishlist?.length || 0;
  const avatarUrl = user?.avatar?.url;

  return (
    <>
      {/* ============================ desktop top bar ============================ */}
      <div className={styles.section}>
        <div className="hidden md:flex h-[80px] items-center justify-between gap-6">
          <Link to="/" className="shrink-0" aria-label="Shopo home">
            <span className="text-2xl font-display font-extrabold tracking-tight text-gradient-brand">
              Shopo
            </span>
          </Link>

          <form
            ref={searchBoxRef}
            onSubmit={handleSearchSubmit}
            className="relative w-[52%]"
            role="search"
          >
            <label htmlFor="header-search" className="sr-only">
              Search products
            </label>
            <input
              id="header-search"
              type="search"
              placeholder="Search refurbished phones, laptops, consoles…"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="h-11 w-full pl-4 pr-11 rounded-xl border border-ink-200 bg-white text-ink-800 placeholder-ink-400 shadow-soft transition focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-brand-600 transition flex items-center justify-center"
            >
              <AiOutlineSearch size={20} />
            </button>

            {showResults && (
              <SearchResults
                  results={searchResults}
                  query={searchTerm.trim()}
                  onPick={() => setSearchTerm("")}
                />
            )}
          </form>

          <Link
            to="/shop-create"
            className="shrink-0 inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-brand-600 text-white text-sm font-semibold shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98]"
          >
            Become a seller
            <IoIosArrowForward />
          </Link>
        </div>
      </div>

      {/* ============================= desktop nav bar ============================ */}
      <div
        className={`${
          isSticky
            ? "fixed top-0 left-0 right-0 z-40 shadow-lift"
            : "relative"
        } hidden lg:block bg-brand-700 transition-shadow`}
      >
        <div
          className={`${styles.section} flex items-center justify-between h-[64px] gap-6`}
        >
          <div ref={categoryRef} className="relative w-[260px] shrink-0">
            <button
              type="button"
              onClick={() => setDropdown((open) => !open)}
              aria-expanded={dropdown}
              aria-haspopup="true"
              className="h-11 w-full pl-10 pr-10 rounded-xl bg-white text-ink-800 font-medium text-left shadow-soft transition hover:bg-ink-50 relative"
            >
              <BiMenuAltLeft
                size={22}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-500"
              />
              All Categories
              <IoIosArrowDown
                size={18}
                className={`absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 transition-transform ${
                  dropdown ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdown && (
              <DropDownData
                categoreisData={categoriesData}
                setDropDown={setDropdown}
              />
            )}
          </div>

          <Navbar active={activeHeading} />

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setShowWishlist(true)}
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative w-10 h-10 rounded-xl text-white/90 hover:bg-white/10 transition flex items-center justify-center"
            >
              <AiOutlineHeart size={24} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-accent-500 rounded-full text-white text-[11px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpenCart(true)}
              aria-label={`Cart, ${cartCount} items`}
              className="relative w-10 h-10 rounded-xl text-white/90 hover:bg-white/10 transition flex items-center justify-center"
            >
              <AiOutlineShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-accent-500 rounded-full text-white text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <Link
                to="/profile"
                aria-label="Your profile"
                className="block w-10 h-10 rounded-full overflow-hidden ring-2 ring-white/40 hover:ring-white transition"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="w-full h-full bg-white/15 text-white flex items-center justify-center">
                    <CgProfile size={22} />
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/login"
                aria-label="Sign in"
                className="w-10 h-10 rounded-xl text-white/90 hover:bg-white/10 transition flex items-center justify-center"
              >
                <CgProfile size={24} />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Reserve the vacated space so content doesn't jump when the bar sticks. */}
      {isSticky && <div className="hidden lg:block h-[64px]" aria-hidden="true" />}

      {/* ============================== mobile header ============================= */}
      <div className="lg:hidden sticky top-0 z-40 bg-white/90 glass border-b border-ink-200">
        <div className="flex items-center justify-between px-3 h-[56px]">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            className="w-10 h-10 rounded-xl text-ink-700 hover:bg-ink-100 transition flex items-center justify-center"
          >
            <BiMenuAltLeft size={26} />
          </button>

          <Link to="/" aria-label="Shopo home">
            <span className="text-xl font-display font-extrabold tracking-tight text-gradient-brand">
              Shopo
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpenCart(true)}
            aria-label={`Cart, ${cartCount} items`}
            className="relative w-10 h-10 rounded-xl text-ink-700 hover:bg-ink-100 transition flex items-center justify-center"
          >
            <AiOutlineShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-accent-500 rounded-full text-white text-[11px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        <div className="px-3 pb-3" ref={searchBoxRef}>
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <label htmlFor="header-search-mobile" className="sr-only">
              Search products
            </label>
            <input
              id="header-search-mobile"
              type="search"
              placeholder="Search refurbished devices…"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="h-10 w-full pl-3 pr-10 rounded-xl border border-ink-200 bg-white text-ink-800 placeholder-ink-400 transition focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-ink-500 flex items-center justify-center"
            >
              <AiOutlineSearch size={18} />
            </button>

            {showResults && (
              <SearchResults
                results={searchResults}
                query={searchTerm.trim()}
                onPick={() => setSearchTerm("")}
              />
            )}
          </form>
        </div>
      </div>

      {/* ============================== mobile drawer ============================= */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-[120] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileNavOpen(false)}
          />

          <div className="absolute inset-y-0 left-0 w-[82%] max-w-[320px] bg-white shadow-float flex flex-col animate-slide-in-right">
            <div className="flex items-center justify-between px-4 h-[56px] border-b border-ink-200">
              <span className="text-lg font-display font-extrabold text-gradient-brand">
                Shopo
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-lg text-ink-600 hover:bg-ink-100 transition flex items-center justify-center"
              >
                <RxCross1 size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div onClick={() => setMobileNavOpen(false)}>
                <Navbar active={activeHeading} mobile />
              </div>

              <div className="px-4 py-3 border-t border-ink-200">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setShowWishlist(true);
                  }}
                  className="w-full flex items-center justify-between py-2.5 text-ink-700 font-medium"
                >
                  <span className="flex items-center gap-2.5">
                    <AiOutlineHeart size={20} />
                    Wishlist
                  </span>
                  <span className="min-w-[22px] h-[22px] px-1.5 bg-ink-100 rounded-full text-xs font-bold text-ink-700 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-ink-200 space-y-2.5">
              <Link
                to="/shop-create"
                onClick={() => setMobileNavOpen(false)}
                className="w-full h-11 rounded-xl bg-brand-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                Become a seller <IoIosArrowForward />
              </Link>

              {isAuthenticated ? (
                <Link
                  to="/profile"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-full h-11 rounded-xl border border-ink-200 text-ink-700 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt=""
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <CgProfile size={18} />
                  )}
                  My account
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileNavOpen(false)}
                    className="h-11 rounded-xl border border-ink-200 text-ink-700 text-sm font-semibold flex items-center justify-center"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/sign-up"
                    onClick={() => setMobileNavOpen(false)}
                    className="h-11 rounded-xl bg-ink-900 text-white text-sm font-semibold flex items-center justify-center"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {openCart && <Cart setOpenCart={setOpenCart} />}
      {showWishlist && <Wishlist setShowWishList={setShowWishlist} />}
    </>
  );
};

export default Header;
