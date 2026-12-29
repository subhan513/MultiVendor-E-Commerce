import React, { useMemo } from "react";
import { useNow } from "../Route/storefront";

const UNITS = [
  { key: "days", label: "Days", ms: 1000 * 60 * 60 * 24 },
  { key: "hours", label: "Hours", ms: 1000 * 60 * 60 },
  { key: "minutes", label: "Mins", ms: 1000 * 60 },
  { key: "seconds", label: "Secs", ms: 1000 },
];

const pad = (value) => String(value).padStart(2, "0");

/**
 * Event countdown.
 *
 * Fixes over the previous version:
 *  - the ticking clock lives in `useNow`, which clears its interval on unmount
 *    (the old code re-created a `setTimeout` on every render, with no cleanup
 *    for the final one and no dependency array);
 *  - a missing or unparseable `endDate` renders a neutral state instead of NaN;
 *  - an already-expired event renders an "offer has ended" state.
 */
const CountDown = ({ data, compact = false }) => {
  const endTime = useMemo(() => {
    const parsed = new Date(data?.endDate ?? "").getTime();
    return Number.isFinite(parsed) ? parsed : null;
  }, [data?.endDate]);

  const now = useNow(1000, endTime !== null);
  const remaining = endTime === null ? null : Math.max(0, endTime - now);

  if (remaining === null) {
    return (
      <p className="text-sm font-medium text-ink-500">No end date set</p>
    );
  }

  if (remaining <= 0) {
    return (
      <p className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        This offer has ended
      </p>
    );
  }

  const values = UNITS.map((unit, index) => {
    const previous = UNITS[index - 1];
    const total = Math.floor(remaining / unit.ms);
    const value = previous ? total % (previous.ms / unit.ms) : total;
    return { ...unit, value };
  });

  return (
    <div
      className={compact ? "flex items-center gap-1.5" : "flex items-center gap-2"}
      role="timer"
      aria-live="off"
      aria-label={`Offer ends in ${values
        .map((unit) => `${unit.value} ${unit.label}`)
        .join(", ")}`}
    >
      {values.map((unit) => (
        <div
          key={unit.key}
          className={`flex min-w-[52px] flex-col items-center rounded-xl bg-ink-900 ${
            compact ? "px-2 py-1" : "px-3 py-2"
          } text-white`}
        >
          <span
            className={`font-display font-semibold tabular-nums ${
              compact ? "text-[15px]" : "text-[20px]"
            }`}
          >
            {pad(unit.value)}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-white/60">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default CountDown;
