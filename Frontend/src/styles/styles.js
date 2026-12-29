/**
 * Shared style tokens.
 *
 * Legacy keys (including the historical `noramlFlex` misspelling) are kept so
 * existing markup keeps working; new work should prefer the semantic keys.
 */
const styles = {
  /* ---------- layout ---------- */
  custom_container: "w-11/12 mx-auto",
  section: "w-11/12 max-w-[1440px] mx-auto",
  page: "w-11/12 max-w-[1440px] mx-auto py-8",

  /* ---------- typography ---------- */
  heading:
    "text-2xl md:text-[28px] text-center md:text-start font-semibold font-display text-ink-900 pb-5",
  sectionTitle:
    "text-xl md:text-2xl font-semibold font-display text-ink-900 tracking-tight",
  sectionSubtitle: "text-sm text-ink-500 mt-1",
  productTitle: "text-[17px] font-semibold font-display text-ink-900",
  productDiscountPrice: "font-bold text-[18px] text-ink-900",
  price: "font-medium text-[15px] text-ink-400 pl-2 line-through",
  shop_name: "pt-3 text-[14px] text-brand-600 font-medium pb-3",

  /* ---------- indicators ---------- */
  active_indicator:
    "absolute bottom-0 left-0 h-[3px] w-full bg-brand-500 rounded-full",
  activeStatus:
    "w-[11px] h-[11px] rounded-full absolute top-0 right-1 bg-emerald-500 ring-2 ring-white",

  /* ---------- buttons ---------- */
  button:
    "min-w-[150px] h-[48px] px-6 my-3 inline-flex items-center justify-center rounded-xl bg-brand-600 text-white font-semibold shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98] cursor-pointer",
  buttonPrimary:
    "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-brand-600 text-white text-sm font-semibold shadow-card transition hover:bg-brand-700 hover:shadow-lift active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer",
  buttonSecondary:
    "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-white text-ink-700 text-sm font-semibold border border-ink-200 shadow-soft transition hover:bg-ink-50 hover:border-ink-300 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer",
  buttonGhost:
    "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-ink-600 text-sm font-semibold transition hover:bg-ink-100 active:scale-[0.98] cursor-pointer",
  buttonDanger:
    "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-accent-600 text-white text-sm font-semibold shadow-card transition hover:bg-accent-500 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer",
  cart_button:
    "px-5 h-[42px] rounded-full bg-accent-500 inline-flex items-center justify-center text-white font-semibold transition hover:bg-accent-600 active:scale-[0.98] cursor-pointer",
  cart_button_text: "text-white text-[15px] font-semibold",

  /* ---------- forms ---------- */
  input:
    "w-full h-11 px-3 rounded-xl border border-ink-200 bg-white text-ink-800 placeholder-ink-400 shadow-soft transition focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15",
  inputArea:
    "w-full px-3 py-2.5 rounded-xl border border-ink-200 bg-white text-ink-800 placeholder-ink-400 shadow-soft transition focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15",
  label: "block text-sm font-medium text-ink-700 mb-1.5",
  formError: "mt-1.5 text-xs font-medium text-accent-600",

  /* ---------- surfaces ---------- */
  card: "bg-white rounded-2xl border border-ink-200/70 shadow-card",
  cardHover:
    "bg-white rounded-2xl border border-ink-200/70 shadow-card transition duration-300 hover:shadow-lift hover:-translate-y-0.5",
  panel: "bg-white rounded-2xl border border-ink-200/70 shadow-soft p-5",

  /* ---------- flex helpers ---------- */
  /** @deprecated historical misspelling — kept for backwards compatibility */
  noramlFlex: "flex items-center",
  normalFlex: "flex items-center",
  flexBetween: "flex items-center justify-between",
  flexCenter: "flex items-center justify-center",
};

export default styles;
