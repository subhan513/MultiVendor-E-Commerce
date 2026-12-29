/**
 * Buyer sign-up.
 *
 * Posts multipart/form-data to `/user/create-user`; the avatar field is named
 * "file" because the backend route uses `upload.single("file")`. Do not rename
 * it to match the seller form — that one uses "avatar" on purpose.
 */
import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { FiLock, FiMail, FiUser } from "react-icons/fi";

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
  validateRequired,
} from "../Login/Login.jsx";

const SignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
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
      name: validateRequired(name, "Full name"),
      email: validateEmail(email),
      password: validatePassword(password),
    });
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length || avatar.error) return;

    const newForm = new FormData();
    // Only append the file when one was chosen — appending `undefined`
    // sends the literal string "undefined" to multer.
    if (avatar.file) newForm.append("file", avatar.file);
    newForm.append("name", name.trim());
    newForm.append("email", email.trim());
    newForm.append("password", password);

    setSubmitting(true);
    try {
      await axios.post(`${server}/user/create-user`, newForm, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      const address = email.trim();
      setSentTo(address);
      toast.success(`Account created. Check ${address} to activate it.`);
      setName("");
      setEmail("");
      setPassword("");
      avatar.clear();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We couldn't create your account. Please try again.",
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
        variant="buyer"
        title="Check your inbox"
        subtitle="Your account is one click away."
      >
        <AuthNotice tone="success" title="Activation email sent.">
          We emailed an activation link to <strong>{sentTo}</strong>. Open it to
          finish setting up your Recircle account — the link expires shortly, so
          don&apos;t wait too long.
        </AuthNotice>

        <div className="mt-6 space-y-3">
          <Button to="/login" fullWidth size="lg">
            Go to sign in
          </Button>
          <Button
            variant="secondary"
            fullWidth
            size="lg"
            onClick={() => setSentTo("")}
          >
            Use a different email
          </Button>
        </div>

        <p className="mt-5 text-center text-xs text-ink-500">
          No email after a few minutes? Check your spam folder, then try signing
          up again.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      variant="buyer"
      title="Create your account"
      subtitle="Shop thousands of products from verified sellers — it takes a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Sign in
          </Link>
          <span className="mx-2 text-ink-300">·</span>
          <Link
            to="/shop-create"
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            Sell on Recircle
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {formError && <AuthNotice tone="error">{formError}</AuthNotice>}

        <Input
          label="Full name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Jane Cooper"
          leftIcon={<FiUser aria-hidden="true" />}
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
          placeholder="you@example.com"
          leftIcon={<FiMail aria-hidden="true" />}
          value={email}
          error={errors.email}
          hint="We'll send an activation link here."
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
          id="user-avatar-input"
          name="file"
          label="Profile photo (optional)"
          preview={avatar.preview}
          fileName={avatar.file?.name}
          error={avatar.error}
          onPick={avatar.onPick}
          onDropFile={avatar.onDropFile}
          onRemove={avatar.clear}
          disabled={submitting}
        />

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>

        <p className="text-center text-xs leading-relaxed text-ink-500">
          By creating an account you agree to Recircle&apos;s terms of service and
          privacy policy.
        </p>
      </form>
    </AuthShell>
  );
};

export default SignUp;
