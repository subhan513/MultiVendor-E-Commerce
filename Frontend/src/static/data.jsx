// navigation Data
export const navItems = [
    {
      title: "Home",
      url: "/",
    },
    {
      title: "Best Selling",
      url: "/best-selling",
    },
    {
      title: "Products",
      url: "/products",
    },
    {
      title: "Events",
      url: "/events",
    },
    {
      title: "FAQ",
      url: "/faq",
    },
  ];
  
  /* ------------------------------------------------------------------
   * Trust strip shown above the category grid.
   *
   * Each claim here maps to a mechanism the application actually
   * implements, so nothing on the homepage promises something a buyer
   * cannot then verify in the product, seller or order flows:
   *   1. condition grading is mandatory on every listing
   *      (see `src/static/refurbished.js` for the published scale)
   *   2. seller shops are approved by an admin before they can list
   *   3. sellers commit to a warranty term per listing
   *   4. checkout is card-processed and orders carry a refund request flow
   *
   * Shape is fixed by `src/components/Route/Categores/Categories.jsx`:
   * `{ id, title, Description, icon }`, icon as inline SVG so a tile can
   * never render as a broken image. Icons use `currentColor` so they
   * inherit the tint the consuming component sets.
   * ---------------------------------------------------------------- */
  export const brandingData = [
    {
      id: 1,
      title: "Every device graded",
      Description: "Checked against one published five-grade scale",
      icon: (
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M9 3.5H7.5A1.5 1.5 0 0 0 6 5v15a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 20V5a1.5 1.5 0 0 0-1.5-1.5H15" />
          <path d="M9 4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6H9V4.5Z" />
          <path d="m9.5 13 1.8 1.8 3.4-3.6" />
        </svg>
      ),
    },
    {
      id: 2,
      title: "Verified refurbishers",
      Description: "Every shop is approved before it can list",
      icon: (
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2.5l7.5 2.7v6c0 4.6-3.1 8.5-7.5 10.3-4.4-1.8-7.5-5.7-7.5-10.3v-6L12 2.5Z" />
          <path d="m8.8 11.8 2.2 2.2 4.2-4.4" />
        </svg>
      ),
    },
    {
      id: 3,
      title: "Warranty-backed listings",
      Description: "Sellers state a warranty term on each device",
      icon: (
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="9.5" r="6" />
          <path d="M12 6.5v3l1.9 1.2" />
          <path d="m8.4 14.8-1.3 6 4.9-2.3 4.9 2.3-1.3-6" />
        </svg>
      ),
    },
    {
      id: 4,
      title: "Protected checkout",
      Description: "Card payments with a refund request on every order",
      icon: (
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19" />
          <path d="M6 14.5h4" />
        </svg>
      ),
    },
  ];
  
  /* ------------------------------------------------------------------
   * Category taxonomy.
   *
   * The marketplace sells refurbished consumer electronics, so the
   * departments are device classes rather than generic retail aisles.
   * Icons are inline SVG: no network request, so a tile can never render
   * as a broken image the way the old hotlinked CDN pictures could.
   * ---------------------------------------------------------------- */
  export const categoriesData = [
    {
      id: 1,
      title: "Smartphones",
      group: "Refurbished devices",
      subTitle: "Graded, battery-tested handsets",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M10.5 5.5h3M11 18.5h2" />
        </svg>
      ),
    },
    {
      id: 2,
      title: "Laptops",
      group: "Refurbished devices",
      subTitle: "Business and consumer notebooks",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="5" width="16" height="10.5" rx="1.5" />
          <path d="M2.5 19h19" />
        </svg>
      ),
    },
    {
      id: 3,
      title: "Tablets",
      group: "Refurbished devices",
      subTitle: "Tablets and e-readers",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M11 17.5h2" />
        </svg>
      ),
    },
    {
      id: 4,
      title: "Desktops & Monitors",
      group: "Refurbished devices",
      subTitle: "Towers, all-in-ones, displays",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="4" width="19" height="12" rx="1.8" />
          <path d="M9 20h6M12 16v4" />
        </svg>
      ),
    },
    {
      id: 5,
      title: "Gaming Consoles",
      group: "Refurbished devices",
      subTitle: "Consoles, controllers, handhelds",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7.5 7h9a5 5 0 0 1 4.6 7l-1 2.4a2 2 0 0 1-3.4.5L15 15H9l-1.7 1.9a2 2 0 0 1-3.4-.5l-1-2.4A5 5 0 0 1 7.5 7Z" />
          <path d="M8 10.5v2M7 11.5h2M15.5 11h.01M17.5 12.5h.01" />
        </svg>
      ),
    },
    {
      id: 6,
      title: "Cameras",
      group: "Refurbished devices",
      subTitle: "Mirrorless, DSLR and lenses",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8.5h3l1.5-2.5h9L18 8.5h3a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z" />
          <circle cx="12" cy="13.5" r="3.2" />
        </svg>
      ),
    },
    {
      id: 7,
      title: "Audio & Headphones",
      group: "Refurbished devices",
      subTitle: "Headphones, earbuds, speakers",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 15v-2a8 8 0 0 1 16 0v2" />
          <rect x="2.5" y="14" width="4.5" height="6.5" rx="2" />
          <rect x="17" y="14" width="4.5" height="6.5" rx="2" />
        </svg>
      ),
    },
    {
      id: 8,
      title: "Wearables",
      group: "Refurbished devices",
      subTitle: "Smartwatches and fitness bands",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="7.5" y="7" width="9" height="10" rx="2.5" />
          <path d="M9.5 7V4.5h5V7M9.5 17v2.5h5V17" />
        </svg>
      ),
    },
    {
      id: 9,
      title: "Parts & Accessories",
      group: "Refurbished devices",
      subTitle: "Batteries, chargers, spares",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.7 6.3a4 4 0 0 1 5 5l-8.2 8.2a2.5 2.5 0 0 1-3.6-3.6Z" />
          <path d="M6.5 3.5 9 6M3.5 6.5 6 9" />
        </svg>
      ),
    },
    {
      id: 10,
      title: "Clothing",
      group: "General",
      subTitle: "Shirts, outerwear and everyday wear",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 3.5 12 6l3-2.5 4.5 2.4-1.6 4.6-2.4-.8V20.5h-7V9.7l-2.4.8L4.5 5.9Z" />
        </svg>
      ),
    },
    {
      id: 11,
      title: "Footwear",
      group: "General",
      subTitle: "Shoes, sneakers and sandals",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 16.5h6l2.6-3 3.3 1.4h4.1a3 3 0 0 1 3 3v2.6H2.5Z" /><path d="M8.5 16.5V6.2l3.6 1.1" />
        </svg>
      ),
    },
    {
      id: 12,
      title: "Beauty & Personal Care",
      group: "General",
      subTitle: "Skincare, haircare and grooming",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="8.5" y="8.5" width="7" height="12" rx="2" /><path d="M10.5 8.5v-3a1.5 1.5 0 0 1 1.5-1.5h0a1.5 1.5 0 0 1 1.5 1.5v3M9 13h6" />
        </svg>
      ),
    },
    {
      id: 13,
      title: "Home & Living",
      group: "General",
      subTitle: "Furniture, decor and kitchen",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9.6V20.5h13V9.6M10 20.5v-6h4v6" />
        </svg>
      ),
    },
    {
      id: 14,
      title: "Books & Stationery",
      group: "General",
      subTitle: "Books, notebooks and supplies",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4.5h6a2.5 2.5 0 0 1 2 1 2.5 2.5 0 0 1 2-1h6v13h-6a2.5 2.5 0 0 0-2 1 2.5 2.5 0 0 0-2-1H4Z" /><path d="M12 5.5v13" />
        </svg>
      ),
    },
    {
      id: 15,
      title: "Sports & Outdoors",
      group: "General",
      subTitle: "Fitness gear and outdoor kit",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" /><path d="M12 3.5c3 2.6 3 14.4 0 17M3.6 9.5h16.8M3.6 14.5h16.8" />
        </svg>
      ),
    },
    {
      id: 16,
      title: "Toys & Games",
      group: "General",
      subTitle: "Toys, puzzles and board games",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="8" cy="8" r="4" /><rect x="13" y="13" width="7.5" height="7.5" rx="1.5" /><path d="M4 13.5h7.5V21H4Z" />
        </svg>
      ),
    },
    {
      id: 17,
      title: "Pet Supplies",
      group: "General",
      subTitle: "Food, bedding and accessories",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="7" cy="8" r="1.8" /><circle cx="12" cy="6" r="1.8" /><circle cx="17" cy="8" r="1.8" /><path d="M12 11c2.6 0 5 2.2 5 4.6 0 1.9-1.6 3.4-3.5 3.4h-3C8.6 19 7 17.5 7 15.6 7 13.2 9.4 11 12 11Z" />
        </svg>
      ),
    },
    {
      id: 18,
      title: "Other",
      group: "General",
      subTitle: "Anything that does not fit above",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.2 3.2c-.5.2-.8.7-.8 1.2v.4M12 17.3h.01" />
        </svg>
      ),
    },
  ];

  // product Data
  /**
   * DEPRECATED fixture data.
   *
   * Real products come from redux (`state.product.allProducts`) and events from
   * `state.events.allevents`. The old hardcoded array used a stale shape
   * (`image_Url`, `discount_price`, `total_sell`) that no longer matches the
   * API, so rendering it crashed cards. The export is kept — empty — so any
   * remaining import resolves instead of throwing.
   */
  export const productData = [];

  /* Footer navigation. Every `link` below is a path declared in
   * `src/App.jsx` — nothing here points at a route that does not exist. */
  export const footerProductLinks = [
    {
      name: "All refurbished devices",
      link: "/products",
    },
    {
      name: "Best selling devices",
      link: "/best-selling",
    },
    {
      name: "Deals and events",
      link: "/events",
    },
    {
      name: "Condition grades explained",
      link: "/faq",
    },
  ];

  export const footercompanyLinks = [
    {
      name: "Apply as a refurbisher",
      link: "/shop-create",
    },
    {
      name: "Refurbisher sign in",
      link: "/shop-login",
    },
    {
      name: "Seller dashboard",
      link: "/shop-login",
    },
    {
      name: "Create a buyer account",
      link: "/sign-up",
    },
  ];

  export const footerSupportLinks = [
    {
      name: "FAQs and grading scale",
      link: "/faq",
    },
    {
      name: "Your orders",
      link: "/profile",
    },
    {
      name: "Warranty and refund requests",
      link: "/profile",
    },
    {
      name: "Message a seller",
      link: "/inbox",
    },
    {
      name: "Sign in",
      link: "/login",
    },
  ];
