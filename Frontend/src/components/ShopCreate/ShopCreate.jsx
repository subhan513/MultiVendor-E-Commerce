/**
 * Seller sign-up.
 *
 * Posts multipart/form-data to `/shop/shop-create`; the avatar field is named
 * "avatar" because that route uses `upload.single("avatar")`. The buyer form
 * uses "file" on purpose — the two names are not interchangeable.
 *
 * The endpoint answers `{ success: true }` with no `message`, so the success
 * copy is written here rather than read off the response.
 */
import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { FiHash, FiLock, FiMail, FiMapPin, FiPhone, FiShoppingBag } from "react-icons/fi";

import { Button, Input, PasswordToggle } from "../ui";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  AuthNotice,
  AuthShell,
  AvatarPicker,
  compactErrors,
  useAvatarUpload,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
  validateZip,
} from "../Login/Login.jsx";

const ShopCreate = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const avatar = useAvatarUpload();

  const clearError = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // guard double submits

    const nextErrors = compactErrors({
      name: validateRequired(name, "Shop name"),
      email: validateEmail(email),
      phoneNumber: validatePhone(phoneNumber),
      address: validateRequired(address, "Address"),
      zipCode: validateZip(zipCode),
      password: validatePassword(password),
    });
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length || avatar.error) return;

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("email", email.trim());
    formData.append("password", password);
    formData.append("address", address.trim());
    formData.append("phoneNumber", phoneNumber.trim());
    formData.append("zipCode", zipCode.trim());
    // Only append a real File — appending `undefined` sends the string
    // "undefined" to multer and breaks the upload.
    if (avatar.file) formData.append("avatar", avatar.file);

    setSubmitting(true);
    try {
      await axios.post(`${server}/shop/shop-create`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      const shopEmail = email.trim();
      setSentTo(shopEmail);
      toast.success(`Shop created. Check ${shopEmail} to activate it.`);
      setName("");
      setEmail("");
      setPhoneNumber("");
      setAddress("");
      setZipCode("");
      setPassword("");
      avatar.clear();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We couldn't create your shop. Please check the details and try again.",
      );
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <AuthShell
        variant="seller"
        title="Almost there — activate your shop"
        subtitle="One click and your storefront is live."
      >
        <AuthNotice tone="success" title="Activation email sent.">
          We emailed an activation link to <strong>{sentTo}</strong>. Open it to
          finish creating your shop, then sign in to your dashboard.
        </AuthNotice>

        <div className="mt-6 space-y-3">
          <Button to="/shop-login" fullWidth size="lg">
            Go to shop sign in
          </Button>
          <Button
            variant="secondary"
            fullWidth
            size="lg"
            onClick={() => setSentTo("")}
          >
            Register another shop
          </Button>
        </div>

        <p className="mt-5 text-center text-xs text-ink-500">
          No email after a few minutes? Check your spam folder, then register
          again with the same address.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      variant="seller"
      title="Create your shop"
      subtitle="Set up your storefront, list your first products and start selling on Recircle."
      footer={
        <>
          Already have a shop?{" "}
          <Link
            to="/shop-login"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Sign in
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
          label="Shop name"
          type="text"
          name="name"
          autoComplete="organization"
          placeholder="Cooper & Co."
          leftIcon={<FiShoppingBag aria-hidden="true" />}
          value={name}
          error={errors.name}
          required
          disabled={submitting}
          onChange={(e) => {
            setName(e.target.value);
            clearError("name");
          }}
        />

        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="shop@example.com"
          leftIcon={<FiMail aria-hidden="true" />}
          value={email}
          error={errors.email}
          hint="We'll send your activation link here."
          required
          disabled={submitting}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
        />

        <Input
          label="Phone number"
          type="tel"
          name="phoneNumber"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+91 98765 43210"
          leftIcon={<FiPhone aria-hidden="true" />}
          value={phoneNumber}
          error={errors.phoneNumber}
          required
          disabled={submitting}
          onChange={(e) => {
            setPhoneNumber(e.target.value);
            clearError("phoneNumber");
          }}
        />

        <Input
          label="Address"
          type="text"
          name="address"
          autoComplete="street-address"
          placeholder="12 Market Street, Mumbai"
          leftIcon={<FiMapPin aria-hidden="true" />}
          value={address}
          error={errors.address}
          required
          disabled={submitting}
          onChange={(e) => {
            setAddress(e.target.value);
            clearError("address");
          }}
        />

        <Input
          label="Zip / postal code"
          type="text"
          name="zipCode"
          autoComplete="postal-code"
          inputMode="numeric"
          placeholder="400001"
          leftIcon={<FiHash aria-hidden="true" />}
          value={zipCode}
          error={errors.zipCode}
          required
          disabled={submitting}
          onChange={(e) => {
            setZipCode(e.target.value);
            clearError("zipCode");
          }}
        />

        <Input
          label="Password"
          type={visible ? "text" : "password"}
          name="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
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

        <AvatarPicker
          id="shop-avatar-input"
          name="avatar"
          label="Shop logo (optional)"
          preview={avatar.preview}
          fileName={avatar.file?.name}
          error={avatar.error}
          onPick={avatar.onPick}
          onDropFile={avatar.onDropFile}
          onRemove={avatar.clear}
          disabled={submitting}
        />

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? "Creating shop…" : "Create shop"}
        </Button>

        <p className="text-center text-xs leading-relaxed text-ink-500">
          We&apos;ll email an activation link before your shop goes live.
        </p>
      </form>
    </AuthShell>
  );
};

export default ShopCreate;
