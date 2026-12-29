/**
 * User sign-in.
 *
 * This file also hosts the small pieces that all four auth screens share
 * (`AuthShell`, `AvatarPicker`, `useAvatarUpload`, the field validators and
 * `AuthNotice`) so the buyer and seller flows stay pixel-identical without
 * duplicating markup. They are named exports; the default export is the
 * Login screen itself, so routing is unchanged.
 */
/* eslint-disable react-refresh/only-export-components --
   The auth helpers (validators + the avatar hook) deliberately live beside the
   Login screen so all four auth screens share one implementation without
   reaching into another team's folder. Cost: this module opts out of React
   Fast Refresh in dev. */
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheck,
  FiLock,
  FiMail,
  FiShoppingBag,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";

import { Button, Card, Input, PasswordToggle, cx } from "../ui";
import { AVATAR_LIMIT_LABEL, MAX_UPLOAD_BYTES } from "../Shop/useImagePicker";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import { loadUser } from "../../redux/actions/user";

/* ================================================================== *
 * Validators — shared by every auth form.
 * Each returns "" when the value is acceptable, or a message to show.
 * ================================================================== */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

export const validateRequired = (value, label) =>
  String(value ?? "").trim() ? "" : `${label} is required.`;

export const validateEmail = (value) => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "Email address is required.";
  if (!EMAIL_PATTERN.test(trimmed))
    return "Enter a valid email address, e.g. you@example.com.";
  return "";
};

export const validatePassword = (value, { min = 6 } = {}) => {
  const raw = String(value ?? "");
  if (!raw) return "Password is required.";
  if (raw.length < min) return `Password must be at least ${min} characters.`;
  return "";
};

export const validatePhone = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "Phone number is required.";
  if (digits.length < 7 || digits.length > 15)
    return "Enter a valid phone number (7–15 digits).";
  return "";
};

export const validateZip = (value) => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "Zip / postal code is required.";
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(trimmed))
    return "Enter a valid zip / postal code.";
  return "";
};

/** Drops empty messages so `Object.keys(...).length` is a real error count. */
export const compactErrors = (candidate) =>
  Object.fromEntries(Object.entries(candidate).filter(([, msg]) => msg));

/* ================================================================== *
 * Avatar upload
 * ================================================================== */

/**
 * One avatar still travels in the same serverless request body as the rest of
 * the sign-up form, so it is held to the same ceiling as a product upload.
 */
export const MAX_AVATAR_BYTES = MAX_UPLOAD_BYTES;

/**
 * Owns the selected file, a single object URL for the preview and the
 * validation message.
 *
 * Exactly one object URL is alive at a time: `swapPreview` revokes the
 * previous one before storing the next, and the unmount cleanup revokes the
 * last. Calling `URL.createObjectURL` inline in render (as this screen used
 * to) leaks a fresh blob URL on every single re-render.
 */
export const useAvatarUpload = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const previewRef = useRef("");

  const swapPreview = (url) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreview(url);
  };

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    },
    [],
  );

  const accept = (picked) => {
    if (!picked) return;
    if (!picked.type?.startsWith("image/")) {
      setFile(null);
      swapPreview("");
      setError("That file isn't an image. Choose a PNG, JPG, WebP or GIF.");
      return;
    }
    if (picked.size > MAX_AVATAR_BYTES) {
      setFile(null);
      swapPreview("");
      setError(
        `That image is over ${AVATAR_LIMIT_LABEL}. Please choose a smaller one.`,
      );
      return;
    }
    setError("");
    setFile(picked);
    swapPreview(URL.createObjectURL(picked));
  };

  const onPick = (event) => {
    const picked = event.target.files?.[0];
    // Reset the input so re-selecting the same file still fires onChange.
    event.target.value = "";
    accept(picked);
  };

  const onDropFile = (dropped) => accept(dropped);

  const clear = () => {
    setFile(null);
    swapPreview("");
    setError("");
  };

  return { file, preview, error, setError, onPick, onDropFile, clear };
};

export const AvatarPicker = ({
  id = "avatar-input",
  name = "file",
  label = "Profile photo",
  hint = `PNG, JPG, WebP or GIF · up to ${AVATAR_LIMIT_LABEL}`,
  preview,
  fileName,
  error,
  onPick,
  onDropFile,
  onRemove,
  disabled = false,
}) => {
  const [dragging, setDragging] = useState(false);
  const describedBy = error ? `${id}-error` : `${id}-hint`;

  return (
    <div>
      <span className="block text-sm font-medium text-ink-700 mb-1.5">
        {label}
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) onDropFile?.(e.dataTransfer?.files?.[0]);
        }}
        className={cx(
          "flex items-center gap-4 rounded-xl border border-dashed p-3 transition",
          dragging
            ? "border-brand-500 bg-brand-50"
            : error
              ? "border-accent-400 bg-accent-500/5"
              : "border-ink-300 bg-ink-50/60",
        )}
      >
        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-ink-200">
          {preview ? (
            <img
              src={preview}
              alt="Selected avatar preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <FiUploadCloud className="h-6 w-6 text-ink-400" aria-hidden="true" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={id}
              className={cx(
                "inline-flex h-9 cursor-pointer items-center rounded-lg border border-ink-200 bg-white px-3",
                "text-[13px] font-semibold text-ink-700 shadow-soft transition hover:bg-ink-50",
                disabled && "pointer-events-none opacity-60",
              )}
            >
              {preview ? "Change photo" : "Choose a photo"}
            </label>

            {preview && (
              <button
                type="button"
                onClick={onRemove}
                disabled={disabled}
                className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-accent-600 transition hover:bg-accent-500/10 disabled:opacity-60"
              >
                <FiX aria-hidden="true" /> Remove
              </button>
            )}
          </div>

          <p
            id={describedBy}
            className={cx(
              "mt-1.5 truncate text-xs",
              error ? "font-medium text-accent-600" : "text-ink-500",
            )}
            role={error ? "alert" : undefined}
          >
            {error || (fileName ? fileName : `Drag an image here · ${hint}`)}
          </p>
        </div>

        <input
          type="file"
          name={name}
          id={id}
          accept="image/*"
          onChange={onPick}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="sr-only"
        />
      </div>
    </div>
  );
};

/* ================================================================== *
 * Shell
 * ================================================================== */

/*
 * Panel copy.
 *
 * Every claim here has to be something the app actually does, and the three
 * figures are facts about how the marketplace works — not invented traction.
 * The previous version advertised "10k+ products", "800+ sellers" and a
 * "4.8/5 buyer rating", none of which were real or derived from anything.
 */
const PANELS = {
  buyer: {
    eyebrow: "ReCell Marketplace",
    heading: "Buy used tech without guessing.",
    body: "Every device is graded against one published scale, carries a warranty term the seller commits to, and can be refund-requested if it arrives below its grade.",
    points: [
      "Five published condition grades, the same for every seller",
      "Battery health and included accessories stated up front",
      "Message a refurbisher before you buy, track the order after",
    ],
    stats: [
      ["5", "Condition grades"],
      ["9", "Device departments"],
      ["0", "Ungraded listings"],
    ],
  },
  seller: {
    eyebrow: "Sell on ReCell",
    heading: "Grade it honestly. Get paid for it.",
    body: "List graded devices, run timed offers and coupons, and withdraw your earnings — with a dashboard that shows exactly how your shop is doing.",
    points: [
      "Publish against a grading scale buyers already understand",
      "Products, events and coupons in one dashboard",
      "Live order and refund tracking, withdrawals to your account",
    ],
    stats: [
      ["0%", "Setup fee"],
      ["5", "Grades to publish against"],
      ["1", "Review before you are verified"],
    ],
  },
};

/** Full-bleed split layout: brand story on the left (lg+), form on the right. */
export const AuthShell = ({
  variant = "buyer",
  title,
  subtitle,
  children,
  footer,
}) => {
  const panel = PANELS[variant] || PANELS.buyer;

  return (
    <div className="min-h-dvh bg-ink-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* ---------------------------------------------------- brand panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent-500/25 blur-3xl"
        />

        <Link
          to="/"
          className="relative z-10 inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <FiShoppingBag aria-hidden="true" />
          </span>
          ReCell
        </Link>

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            {panel.eyebrow}
          </p>
          <p className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-white">
            {panel.heading}
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-white/80">
            {panel.body}
          </p>

          <ul className="mt-8 space-y-3">
            {panel.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-white/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <FiCheck className="h-3 w-3" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <dl className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
          {panel.stats.map(([value, caption]) => (
            <div key={caption}>
              <dt className="sr-only">{caption}</dt>
              <dd>
                <span className="block font-display text-2xl font-semibold text-white">
                  {value}
                </span>
                <span className="mt-0.5 block text-xs text-white/65">
                  {caption}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </aside>

      {/* ----------------------------------------------------------- form */}
      <main className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md animate-fade-up">
          <div className="mb-8 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-ink-900 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <FiShoppingBag aria-hidden="true" />
              </span>
              ReCell
            </Link>
            <Link
              to="/"
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
            >
              <FiArrowLeft aria-hidden="true" /> Back to store
            </Link>
          </div>

          <h1 className="font-display text-[28px] font-semibold tracking-tight text-ink-900 sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-ink-500">{subtitle}</p>
          )}

          <Card className="mt-7 p-6 sm:p-8">{children}</Card>

          {footer && (
            <div className="mt-6 text-center text-sm text-ink-600">{footer}</div>
          )}
        </div>
      </main>
    </div>
  );
};

/** Inline banner used for form-level failures and success confirmations. */
export const AuthNotice = ({ tone = "info", title, children }) => {
  const tones = {
    info: "border-brand-200 bg-brand-50 text-brand-800",
    error: "border-accent-400/50 bg-accent-500/10 text-accent-600",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm",
        tones[tone] || tones.info,
      )}
    >
      <span className="mt-0.5 shrink-0">
        {tone === "success" ? (
          <FiCheck aria-hidden="true" />
        ) : (
          <FiAlertCircle aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0">
        {title && <strong className="font-semibold">{title} </strong>}
        {children}
      </span>
    </div>
  );
};

/* ================================================================== *
 * Login screen
 * ================================================================== */

const REMEMBER_KEY = "shopo:remembered-email";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // "Remember me" is real: it prefills the address on the next visit.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        setEmail(saved);
        setRemember(true);
      }
    } catch {
      /* storage can be blocked — the form still works without it */
    }
  }, []);

  const clearError = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // guard double submits

    const nextErrors = compactErrors({
      email: validateEmail(email),
      password: validatePassword(password),
    });
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await axios.post(
        `${server}/user/login`,
        { email: email.trim(), password },
        { withCredentials: true },
      );

      try {
        if (remember) window.localStorage.setItem(REMEMBER_KEY, email.trim());
        else window.localStorage.removeItem(REMEMBER_KEY);
      } catch {
        /* ignore storage failures */
      }

      toast.success("Signed in successfully. Welcome back!");
      // Re-hydrate auth state through redux instead of reloading the page.
      dispatch(loadUser());
      navigate("/", { replace: true });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We couldn't sign you in. Check your email and password and try again.",
      );
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      variant="buyer"
      title="Sign in to your account"
      subtitle="Welcome back — pick up right where you left off."
      footer={
        <>
          New to ReCell?{" "}
          <Link
            to="/sign-up"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Create an account
          </Link>
          <span className="mx-2 text-ink-300">·</span>
          <Link
            to="/shop-create"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Sell on ReCell
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {formError && <AuthNotice tone="error">{formError}</AuthNotice>}

        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          leftIcon={<FiMail aria-hidden="true" />}
          value={email}
          error={errors.email}
          required
          disabled={submitting}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
        />

        <Input
          label="Password"
          type={visible ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          leftIcon={<FiLock aria-hidden="true" />}
          rightSlot={
            <PasswordToggle
              visible={visible}
              onToggle={() => setVisible((v) => !v)}
            />
          }
          value={password}
          error={errors.password}
          required
          disabled={submitting}
          onChange={(e) => {
            setPassword(e.target.value);
            clearError("password");
          }}
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-600">
          <input
            type="checkbox"
            name="remember-me"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600"
          />
          Remember my email on this device
        </label>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-5 border-t border-ink-200 pt-5 text-center text-xs leading-relaxed text-ink-500">
        Trouble signing in? Reach out from the{" "}
        <Link to="/faq" className="font-medium text-brand-700 hover:underline">
          help centre
        </Link>{" "}
        and we&apos;ll get you back in.
      </p>
    </AuthShell>
  );
};

export default Login;
