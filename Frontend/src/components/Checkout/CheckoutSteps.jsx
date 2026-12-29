import React from "react";
import { FiCheck } from "react-icons/fi";
import { cx } from "../ui";

const STEPS = [
  { id: 1, label: "Shipping" },
  { id: 2, label: "Payment" },
  { id: 3, label: "Confirmation" },
];

/**
 * Progress indicator for the checkout flow.
 *
 * `active` is the 1-based number of the step the customer is on, so a step is
 * complete when its id is below `active` and current when it equals it. The
 * previous version compared `active > 2` / `active > 3`, which meant the final
 * step never lit up and the connector states were off by one.
 */
const CheckoutSteps = ({ active = 1 }) => {
  const current = Number(active) || 1;

  return (
    <nav aria-label="Checkout progress" className="w-full flex justify-center px-4">
      <ol className="w-full max-w-2xl flex items-center">
        {STEPS.map((step, index) => {
          const done = step.id < current;
          const isCurrent = step.id === current;
          const isLast = index === STEPS.length - 1;

          return (
            <li
              key={step.id}
              className={cx("flex items-center", !isLast && "flex-1")}
            >
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <span
                  aria-hidden="true"
                  className={cx(
                    "w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm font-semibold transition",
                    done && "bg-emerald-600 text-white",
                    isCurrent && "bg-brand-600 text-white shadow-card",
                    !done && !isCurrent && "bg-ink-100 text-ink-400",
                  )}
                >
                  {done ? <FiCheck size={17} /> : step.id}
                </span>
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className={cx(
                    "text-xs sm:text-sm font-semibold whitespace-nowrap",
                    isCurrent
                      ? "text-brand-700"
                      : done
                        ? "text-ink-700"
                        : "text-ink-400",
                  )}
                >
                  {step.label}
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
              </div>

              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cx(
                    "flex-1 h-1 mx-2 sm:mx-3 rounded-full transition-colors",
                    done ? "bg-emerald-500" : "bg-ink-200",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CheckoutSteps;
