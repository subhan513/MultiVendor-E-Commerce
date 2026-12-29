import React from "react";
import { Spinner } from "../ui/index.jsx";

/**
 * Full-page loading state.
 *
 * Uses the shared CSS/SVG spinner rather than a Lottie JSON animation — the
 * old version pulled in `lottie-react` plus an animation file just to spin.
 */
const Loader = ({ label = "Loading…" }) => (
  <div
    className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3"
    role="status"
    aria-live="polite"
  >
    <Spinner size={38} className="text-brand-600" />
    <span className="text-sm font-medium text-ink-500">{label}</span>
  </div>
);

export default Loader;
