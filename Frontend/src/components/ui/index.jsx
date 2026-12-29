/**
 * Shared UI primitives.
 *
 * Every screen should compose these rather than hand-rolling buttons, inputs
 * and cards, so spacing, focus rings, disabled states and loading states stay
 * consistent across the storefront, the seller dashboard and the admin area.
 */
import React, { forwardRef, useId } from "react";
import { Link } from "react-router-dom";

/* ------------------------------------------------------------------ utils */

export const cx = (...parts) => parts.filter(Boolean).join(" ");

/* ---------------------------------------------------------------- Spinner */

export const Spinner = ({ size = 18, className = "" }) => (
  <svg
    className={cx("animate-spin", className)}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
      className="opacity-25"
    />
    <path
      d="M22 12a10 10 0 0 0-10-10"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/* ----------------------------------------------------------------- Button */

const BUTTON_VARIANTS = {
  primary:
    "bg-brand-600 text-white shadow-card hover:bg-brand-700 hover:shadow-lift focus-visible:outline-brand-600",
  secondary:
    "bg-white text-ink-700 border border-ink-200 shadow-soft hover:bg-ink-50 hover:border-ink-300",
  ghost: "text-ink-600 hover:bg-ink-100",
  danger:
    "bg-accent-600 text-white shadow-card hover:bg-accent-500 hover:shadow-lift",
  success:
    "bg-emerald-600 text-white shadow-card hover:bg-emerald-700 hover:shadow-lift",
  outline:
    "bg-transparent text-brand-700 border border-brand-300 hover:bg-brand-50",
};

const BUTTON_SIZES = {
  sm: "h-9 px-3.5 text-[13px] rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-[15px] rounded-xl gap-2",
};

/**
 * Renders a <button> by default, or a react-router <Link> when `to` is given,
 * or an <a> when `href` is given — so navigation and actions share one look.
 */
export const Button = forwardRef(function Button(
  {
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    className = "",
    to,
    href,
    type = "button",
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;

  const classes = cx(
    "inline-flex items-center justify-center font-semibold transition select-none",
    "active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none",
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    fullWidth && "w-full",
    className,
  );

  const content = (
    <>
      {loading ? <Spinner /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </>
  );

  // A disabled link is not focusable/clickable, so render it as a button.
  if (to && !isDisabled) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href && !isDisabled) {
    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        rel="noreferrer"
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
});

/* ------------------------------------------------------------------ Input */

export const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    id,
    className = "",
    leftIcon,
    rightSlot,
    required,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-ink-700 mb-1.5"
        >
          {label}
          {required && <span className="text-accent-600 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(
            "w-full h-11 rounded-xl border bg-white text-ink-800 placeholder-ink-400",
            "shadow-soft transition focus:outline-none focus:ring-4",
            leftIcon ? "pl-10" : "pl-3",
            rightSlot ? "pr-11" : "pr-3",
            error
              ? "border-accent-500 focus:border-accent-500 focus:ring-accent-500/15"
              : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/15",
          )}
          {...rest}
        />

        {rightSlot && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            {rightSlot}
          </span>
        )}
      </div>

      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-accent-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

/* --------------------------------------------------------------- Textarea */

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, className = "", required, rows = 4, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-ink-700 mb-1.5"
        >
          {label}
          {required && <span className="text-accent-600 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        className={cx(
          "w-full px-3 py-2.5 rounded-xl border bg-white text-ink-800",
          "placeholder-ink-400 shadow-soft transition focus:outline-none focus:ring-4",
          error
            ? "border-accent-500 focus:border-accent-500 focus:ring-accent-500/15"
            : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/15",
        )}
        {...rest}
      />
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-accent-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-500">{hint}</p>
      ) : null}
    </div>
  );
});

/* ----------------------------------------------------------------- Select */

export const Select = forwardRef(function Select(
  { label, error, id, className = "", children, required, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-ink-700 mb-1.5"
        >
          {label}
          {required && <span className="text-accent-600 ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        className={cx(
          "w-full h-11 px-3 rounded-xl border bg-white text-ink-800 shadow-soft",
          "transition focus:outline-none focus:ring-4 cursor-pointer",
          error
            ? "border-accent-500 focus:border-accent-500 focus:ring-accent-500/15"
            : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/15",
        )}
        {...rest}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-accent-600">
          {error}
        </p>
      )}
    </div>
  );
});

/* ------------------------------------------------------------------- Card */

export const Card = ({ children, className = "", hover = false, ...rest }) => (
  <div
    className={cx(
      "bg-white rounded-2xl border border-ink-200/70 shadow-card",
      hover && "transition duration-300 hover:shadow-lift hover:-translate-y-0.5",
      className,
    )}
    {...rest}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ Badge */

const BADGE_TONES = {
  neutral: "bg-ink-100 text-ink-700",
  brand: "bg-brand-50 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
};

export const Badge = ({ children, tone = "neutral", className = "" }) => (
  <span
    className={cx(
      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold",
      BADGE_TONES[tone] || BADGE_TONES.neutral,
      className,
    )}
  >
    {children}
  </span>
);

/* --------------------------------------------------------------- Skeleton */

export const Skeleton = ({ className = "" }) => (
  <div className={cx("skeleton rounded-lg", className)} aria-hidden="true" />
);

export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-ink-200/70 shadow-card p-4">
    <Skeleton className="w-full aspect-square mb-4" />
    <Skeleton className="h-3 w-1/3 mb-2.5" />
    <Skeleton className="h-4 w-4/5 mb-2.5" />
    <Skeleton className="h-4 w-2/5" />
  </div>
);

/* ------------------------------------------------------------- EmptyState */

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  className = "",
}) => (
  <div
    className={cx(
      "flex flex-col items-center justify-center text-center py-16 px-6",
      className,
    )}
  >
    {icon && (
      <div className="w-16 h-16 rounded-2xl bg-ink-100 flex items-center justify-center text-ink-400 mb-4">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
    {description && (
      <p className="mt-1.5 text-sm text-ink-500 max-w-sm">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

/* ------------------------------------------------------------ SectionHead */

export const SectionHeading = ({ title, subtitle, action, className = "" }) => (
  <div
    className={cx(
      "flex items-end justify-between gap-4 flex-wrap mb-6",
      className,
    )}
  >
    <div>
      <h2 className="text-xl md:text-2xl font-semibold font-display text-ink-900 tracking-tight">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-ink-500 mt-1">{subtitle}</p>}
    </div>
    {action}
  </div>
);

/* ------------------------------------------------------------------ Modal */

export const Modal = ({ open, onClose, title, children, className = "" }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cx(
          "relative w-full max-w-lg bg-white rounded-2xl shadow-float",
          "max-h-[88vh] overflow-y-auto animate-scale-in",
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-ink-200">
            <h3 className="text-base font-semibold text-ink-900">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-700 transition flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------- PasswordToggle UI */

export const PasswordToggle = ({ visible, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={visible ? "Hide password" : "Show password"}
    className="w-8 h-8 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-700 transition flex items-center justify-center"
  >
    {visible ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 3l18 18M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2M6.7 6.7C4 8.3 2 12 2 12s3.6 7 10 7c2 0 3.7-.7 5.1-1.6M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.7 3.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )}
  </button>
);
