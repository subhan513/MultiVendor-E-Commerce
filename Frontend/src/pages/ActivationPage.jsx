/**
 * Buyer account activation.
 *
 * Reached from the link in the activation email. The request is fired once —
 * the ref guard stops React 19 StrictMode from double-posting the token, which
 * would make a valid token look expired on the second call.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

import { Button, Spinner } from "../components/ui";
import { AuthShell } from "../components/Login/Login.jsx";
import { server } from "../server";
import { getApiErrorMessage } from "../utils/apiError";

const ActivationPage = () => {
  const { activation_token } = useParams();
  // Derived from the route on first render, so a malformed link renders its
  // failure state immediately instead of setting state from inside an effect.
  const [status, setStatus] = useState(
    activation_token ? "verifying" : "failed",
  ); // verifying | success | failed
  const [message, setMessage] = useState(
    activation_token ? "" : "This activation link is missing its token.",
  );
  const requested = useRef(false);

  useEffect(() => {
    if (!activation_token) return undefined;
    if (requested.current) return undefined;
    requested.current = true;

    (async () => {
      try {
        await axios.post(`${server}/user/activation`, { activation_token });
        setStatus("success");
      } catch (error) {
        setMessage(
          getApiErrorMessage(
            error,
            "This activation link is invalid or has expired.",
          ),
        );
        setStatus("failed");
      }
    })();

    return undefined;
  }, [activation_token]);

  return (
    <AuthShell
      variant="buyer"
      title={
        status === "verifying"
          ? "Activating your account"
          : status === "success"
            ? "Your account is ready"
            : "We couldn't activate your account"
      }
      subtitle={
        status === "verifying"
          ? "This only takes a moment."
          : status === "success"
            ? "Welcome to Recircle — sign in and start shopping."
            : "Activation links expire quickly for security."
      }
    >
      {status === "verifying" && (
        <div
          className="flex items-center gap-3 text-sm text-ink-600"
          role="status"
          aria-live="polite"
        >
          <Spinner className="text-brand-600" size={22} />
          Verifying your activation link…
        </div>
      )}

      {status === "success" && (
        <div role="status" aria-live="polite">
          <div className="flex items-start gap-3">
            <FiCheckCircle
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-ink-600">
              Your account has been activated. You can sign in now — your cart
              and wishlist travel with you across devices.
            </p>
          </div>
          <div className="mt-6 space-y-3">
            <Button to="/login" fullWidth size="lg">
              Sign in
            </Button>
            <Button to="/" variant="secondary" fullWidth size="lg">
              Browse the store
            </Button>
          </div>
        </div>
      )}

      {status === "failed" && (
        <div role="alert">
          <div className="flex items-start gap-3">
            <FiXCircle
              className="mt-0.5 h-6 w-6 shrink-0 text-accent-600"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-ink-600">
              {message || "This activation link is invalid or has expired."}
            </p>
          </div>
          <div className="mt-6 space-y-3">
            <Button to="/sign-up" fullWidth size="lg">
              Sign up again
            </Button>
            <Button to="/login" variant="secondary" fullWidth size="lg">
              I already have an account
            </Button>
          </div>
          <p className="mt-5 text-center text-xs text-ink-500">
            Still stuck? Have a look at the{" "}
            <Link to="/faq" className="font-medium text-brand-700 hover:underline">
              help centre
            </Link>
            .
          </p>
        </div>
      )}
    </AuthShell>
  );
};

export default ActivationPage;
