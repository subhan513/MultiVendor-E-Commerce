import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import EventCard from "./EventCard.jsx";
import {
  SectionHeading,
  Button,
  Skeleton,
  EmptyState,
} from "../ui/index.jsx";
import { catalogueProducts, useNow } from "../Route/storefront";

const TimerIcon = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
    <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M12 9.5V13l2.5 1.5M9.5 2.5h5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Home page events band.
 *
 * Set on the page-grey surface rather than white, so the two product grids
 * either side of it (Best deals above, Featured below) read as separate
 * shelves instead of merging into one long wall of cards.
 *
 * Shows the first live event from redux. `eventLoading` starts as `null` —
 * before the request has been dispatched there is neither data nor a failure —
 * so anything other than an explicit `false` counts as still loading. That is
 * what stops the empty state flashing on first paint.
 */
const Events = () => {
  const { allevents, eventLoading } = useSelector((state) => state.events);

  // Events are products with a date window, so they are held to the same
  // catalogue scope as the rest of the storefront.
  //
  // A section headed "Live right now" has to mean it. An offer whose window
  // has closed still belongs on the events page and in the seller's
  // dashboard, where its history is the point, but showing it here puts an
  // expired countdown on the front page and makes the whole section read as
  // stale. An offer with no end date is not shown either: nothing establishes
  // that it is running.
  // A minute is close enough: nothing here counts down in seconds.
  const now = useNow(60_000);
  const events = useMemo(() => {
    return catalogueProducts(allevents).filter((event) => {
      const ends = new Date(event?.endDate ?? event?.Finish_Date ?? "").getTime();
      return Number.isFinite(ends) && ends > now;
    });
  }, [allevents, now]);
  const isLoading = eventLoading !== false;

  return (
    <section className="bg-ink-50" aria-label="Running offers">
      <div className={`${styles.section} py-14 md:py-20`}>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-600">
          Limited time
        </p>
        <SectionHeading
          title="Live right now"
          subtitle="Timed offers a seller is running from their dashboard. They end when the countdown does."
          action={
            events.length > 1 ? (
              <Button to="/events" variant="secondary" size="sm">
                All {events.length} offers
              </Button>
            ) : null
          }
        />

        {isLoading ? (
          <Skeleton className="h-80 w-full rounded-2xl md:h-[420px]" />
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-300 bg-white/60">
            <EmptyState
              icon={<TimerIcon />}
              title="No offers are running"
              description="Sellers launch timed offers from their own dashboard, and nothing is live at the moment. The catalogue is open in the meantime."
              action={
                <Button to="/products" variant="secondary">
                  Browse the catalogue
                </Button>
              }
            />
          </div>
        ) : (
          <EventCard data={events[0]} />
        )}
      </div>
    </section>
  );
};

export default Events;
