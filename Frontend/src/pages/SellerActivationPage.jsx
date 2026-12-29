/**
 * Shop activation.
 *
 * Reached from the link in the shop activation email. The request is fired
 * once — the ref guard stops React 19 StrictMode from double-posting the
 * token, which would make a valid token look expired on the second call.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

import { Button, Spinner } from "../components/ui";
import { AuthShell } from "../components/Login/Login.jsx";
import { server } from "../server";
import { getApiErrorMessage } from "../utils/apiError";

const SellerActivationPage = () => {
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
        await axios.post(
          `${server}/shop/activation`,
          { activation_token },
          { withCredentials: true },
        );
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
      variant="seller"
      title={
        status === "verifying"
          ? "Activating your shop"
          : status === "success"
            ? "Your shop is live"
            : "We couldn't activate your shop"
      }
      subtitle={
        status === "verifying"
          ? "This only takes a moment."
          : status === "success"
            ? "Sign in to your dashboard and list your first product."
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
              Your shop has been activated. Sign in to add products, create
              events and start taking orders.
            </p>
          </div>
          <div className="mt-6 space-y-3">
            <Button to="/shop-login" fullWidth size="lg">
              Sign in to your shop
            </Button>
            <Button to="/" variant="secondary" fullWidth size="lg">
              Back to store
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
            <Button to="/shop-create" fullWidth size="lg">
              Register the shop again
            </Button>
            <Button to="/shop-login" variant="secondary" fullWidth size="lg">
              My shop is already active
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

export default SellerActivationPage;
