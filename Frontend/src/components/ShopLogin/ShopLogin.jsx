/**
 * Seller sign-in. Default export is kept so routing is unchanged.
 */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { FiLock, FiMail } from "react-icons/fi";

import { Button, Input, PasswordToggle } from "../ui";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import { loadSeller } from "../../redux/actions/user";
import {
  AuthNotice,
  AuthShell,
  compactErrors,
  validateEmail,
  validatePassword,
} from "../Login/Login.jsx";

const ShopLogin = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
        `${server}/shop/shop-login`,
        { email: email.trim(), password },
        { withCredentials: true },
      );

      toast.success("Signed in. Opening your dashboard…");
      // Re-hydrate seller state through redux instead of a full page reload.
      dispatch(loadSeller());
      navigate("/dashboard", { replace: true });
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
      variant="seller"
      title="Sign in to your shop"
      subtitle="Manage products, orders and payouts from your seller dashboard."
      footer={
        <>
          Don&apos;t have a shop yet?{" "}
          <Link
            to="/shop-create"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Create a shop
          </Link>
          <span className="mx-2 text-ink-300">·</span>
          <Link
            to="/login"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Sign in as a buyer
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {formError && <AuthNotice tone="error">{formError}</AuthNotice>}

        <Input
          label="Shop email address"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="shop@example.com"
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

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? "Signing in…" : "Sign in to dashboard"}
        </Button>
      </form>

      <p className="mt-5 border-t border-ink-200 pt-5 text-center text-xs leading-relaxed text-ink-500">
        Shop not activated yet? Open the activation link we emailed you when the
        shop was created.
      </p>
    </AuthShell>
  );
};

export default ShopLogin;
