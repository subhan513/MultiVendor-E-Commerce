import React from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import EventCard from "./EventCard.jsx";
import { SectionHeading, Button, Skeleton } from "../ui/index.jsx";

/**
 * Homepage events strip: shows the first live event from redux, or nothing at
 * all when the marketplace has no running promotions.
 */
const Events = () => {
  const { allevents, eventLoading } = useSelector((state) => state.events);
  const events = Array.isArray(allevents) ? allevents.filter(Boolean) : [];

  if (eventLoading) {
    return (
      <section className={`${styles.section} mb-12`}>
        <SectionHeading title="Popular events" />
        <Skeleton className="h-[320px] w-full rounded-2xl" />
      </section>
    );
  }

  if (events.length === 0) return null;

  return (
    <section className={`${styles.section} mb-12`} aria-labelledby="events">
      <SectionHeading
        title="Popular events"
        subtitle="Flash offers from our sellers — they end when the timer does."
        action={
          events.length > 1 ? (
            <Button to="/events" variant="secondary" size="sm">
              All {events.length} events
            </Button>
          ) : null
        }
      />
      <div id="events">
        <EventCard data={events[0]} />
      </div>
    </section>
  );
};

export default Events;
