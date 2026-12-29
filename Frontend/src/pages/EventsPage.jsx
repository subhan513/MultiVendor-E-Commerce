import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import EventCard from "../components/Events/EventCard";
import styles from "../styles/styles";
import { Button, EmptyState, Skeleton } from "../components/ui/index.jsx";
import { useNow } from "../components/Route/storefront";

const FILTERS = [
  { value: "live", label: "Live now" },
  { value: "ended", label: "Ended" },
  { value: "all", label: "All" },
];

const endTimeOf = (event) => {
  const parsed = new Date(event?.endDate ?? "").getTime();
  return Number.isFinite(parsed) ? parsed : null;
};

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
    <rect
      x="3"
      y="5"
      width="18"
      height="16"
      rx="3"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const EventsPage = () => {
  const { allevents, eventLoading } = useSelector((state) => state.events);
  const [filter, setFilter] = useState("live");

  const events = useMemo(
    () => (Array.isArray(allevents) ? allevents.filter(Boolean) : []),
    [allevents],
  );

  // One minute of granularity is plenty to decide "live" vs "ended".
  const now = useNow(30000);

  const visible = useMemo(() => {
    const list = events.filter((event) => {
      const end = endTimeOf(event);
      if (filter === "all" || end === null) return filter !== "ended";
      return filter === "live" ? end > now : end <= now;
    });
    return list.sort((a, b) => (endTimeOf(a) ?? 0) - (endTimeOf(b) ?? 0));
  }, [events, filter, now]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header activeHeading={4} />

      <main className={`${styles.section} flex-1 py-8`}>
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl">
              Events &amp; flash offers
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Time-boxed deals from our sellers — when the timer stops, so does
              the price.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter events"
            className="flex gap-1 rounded-xl border border-ink-200 bg-white p-1 shadow-soft"
          >
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                aria-pressed={filter === option.value}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  filter === option.value
                    ? "bg-brand-600 text-white shadow-soft"
                    : "text-ink-600 hover:bg-ink-100"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </header>

        {eventLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, index) => (
              <Skeleton
                key={`event-skeleton-${index}`}
                className="h-[300px] w-full rounded-2xl"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon />}
            title={
              filter === "live" ? "No live events right now" : "Nothing to show"
            }
            description="Sellers run flash offers regularly — check back soon or browse the full catalogue."
            action={
              <Button to="/products" variant="primary">
                Browse products
              </Button>
            }
          />
        ) : (
          <div>
            <p className="mb-4 text-sm text-ink-500" aria-live="polite">
              {visible.length} event{visible.length === 1 ? "" : "s"}
            </p>
            {visible.map((event) => (
              <EventCard key={event._id} data={event} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default EventsPage;
