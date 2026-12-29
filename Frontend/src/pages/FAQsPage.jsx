import React, { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import styles from "../styles/styles";
import { CONDITION_GRADES, WARRANTY_OPTIONS } from "../static/refurbished";

/**
 * Buyer FAQ for a refurbished-electronics marketplace.
 *
 * The grading answer renders `CONDITION_GRADES` straight from
 * `src/static/refurbished.js` rather than restating the definitions in prose.
 * The seller grading form, the product badges, the filters and this page
 * therefore all read from one array: the published scale cannot drift out of
 * step with what the FAQ claims it says.
 *
 * Every answer below describes a mechanism this application implements. Where
 * something is the seller's responsibility rather than the platform's, the
 * answer says so instead of implying a guarantee that does not exist.
 */
const FAQS = [
  {
    id: "grades",
    question: "What does each condition grade mean?",
    answer: (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink-600">
          Condition is not free text. Every listing must carry one of five
          platform-defined grades, and the definition below is the same text
          shown to the seller when they grade the device and to you when you
          decide. Grades run best-first.
        </p>
        <ul className="space-y-3">
          {CONDITION_GRADES.map((grade) => (
            <li
              key={grade.value}
              className="rounded-xl border border-ink-200/70 bg-ink-50/60 p-4"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${grade.dotClass}`}
                />
                <span className="text-sm font-semibold text-ink-900">
                  {grade.label}
                </span>
                <span
                  className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${grade.badgeClass}`}
                >
                  {grade.short}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {grade.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: "tested",
    question: "Are devices tested before they are listed?",
    answer: (
      <>
        <p className="text-sm leading-relaxed text-ink-600">
          Yes, and the listing shows you exactly which tests were run. Every
          refurbished listing carries a functional test checklist drawn from a
          fixed list for that kind of device — a phone is asked about its
          cameras, SIM, biometrics and whether the display is original; a
          console about its disc drive, ports and video output; a camera about
          its shutter count, optics and autofocus.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          What matters is that the unticked boxes stay on the page. A test the
          seller did not run is shown to you as{" "}
          <span className="font-medium text-ink-700">not tested</span>, rather
          than left out, so you can see the gaps and not only the claims. The
          grade works alongside it: everything from Like New down to Fair is
          defined as fully functional, and only For Parts may be sold without a
          guarantee that the device powers on. Battery-powered departments also
          report a battery health percentage.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          To be plain about who does what: we do not take delivery of stock, so
          we do not bench-test it ourselves. The seller declares the tests, and
          is answerable through a refund for a confirmed test the device fails.
          What the platform enforces is the vocabulary, the requirement to
          answer, and the visibility of an unanswered test.
        </p>
      </>
    ),
  },
  {
    id: "mismatch",
    question: "What if a device arrives worse than its stated grade?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Open the order from Profile &rarr; All orders and choose{" "}
        <span className="font-medium text-ink-800">Request a refund</span> once
        it has been delivered. Say which part of the grade the device does not
        match — a crack on an Excellent listing, a fault on anything above For
        Parts — because the published definition is what the seller is held to.
        The order moves to{" "}
        <span className="font-medium text-ink-800">Refund requested</span>, which
        you can follow on the order tracking page and under Profile &rarr;
        Refunds. The shop reviews it and issues the refund to your original
        payment method; the refunded amount returns to the shop&rsquo;s balance
        only after that.
      </p>
    ),
  },
  {
    id: "warranty",
    question: "How does the warranty work, and how do I claim?",
    answer: (
      <div className="space-y-3">
        <p className="text-sm leading-relaxed text-ink-600">
          The warranty is given by the refurbisher who sold the device, not by
          ReCell. Sellers commit to a term when they create the listing and it
          is shown on the product page, so you know the cover before you buy.
          The available terms are:
        </p>
        <ul className="flex flex-wrap gap-2">
          {WARRANTY_OPTIONS.map((option) => (
            <li
              key={option.value}
              className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-700"
            >
              {option.label}
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed text-ink-600">
          To claim, message the shop from the product page or from your Inbox
          with the order and the fault. A device graded For Parts is sold as-is
          and carries no warranty by definition. If a shop does not honour a
          term it published, raise a refund request on the order so there is a
          record attached to the transaction.
        </p>
      </div>
    ),
  },
  {
    id: "sellers",
    question: "How are sellers verified?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Anyone can apply to sell through{" "}
        <span className="font-medium text-ink-800">Apply as a refurbisher</span>
        , but an application is not a shop. The seller confirms their email from
        an activation link, and an administrator reviews the shop — its
        details, its address and its listings — from the admin console before
        and while it trades. Shops and individual listings can be removed from
        there, and payouts to a shop are released through a withdrawal request
        an administrator approves, which gives us a lever on a seller who is not
        honouring grades.
      </p>
    ),
  },
  {
    id: "serials",
    question: "Why is the serial number only partly shown?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Sellers record a serial or IMEI for each device so a unit stays
        traceable to its listing and its grade. A full serial on a public page
        is an identifier worth not publishing — it can be used to impersonate
        the device — so listings show only the last four characters. The full
        value stays with the order.
      </p>
    ),
  },
  {
    id: "tracking",
    question: "How do I track my order?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Sign in and open Profile &rarr; All orders, then pick the order you
        want. The tracking page shows each status change the shop records, from
        Processing through to Delivered, and the refund path if you have opened
        a refund request.
      </p>
    ),
  },
  {
    id: "payments",
    question: "How do payments work?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Card payments are processed by Stripe, so card details are handled by
        the payment provider and are never stored on our servers. Cash on
        delivery is offered by participating shops. Refunds are returned to the
        method you paid with.
      </p>
    ),
  },
  {
    id: "selling",
    question: "I refurbish devices. How do I start listing?",
    answer: (
      <p className="text-sm leading-relaxed text-ink-600">
        Apply from{" "}
        <Link
          to="/shop-create"
          className="font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
        >
          Apply as a refurbisher
        </Link>
        , activate your email, and add your first device from the seller
        dashboard. Grading is mandatory on the listing form: you pick a
        condition grade, a warranty term, and — in battery-powered departments —
        a battery health figure. Listing is free; a commission is taken when a
        device sells.
      </p>
    ),
  },
];

const FAQPage = () => (
  <div className="flex min-h-dvh flex-col">
    <Header activeHeading={5} />
    <main className="flex-1">
      <Faq />
    </main>
    <Footer />
  </div>
);

const Faq = () => {
  const [openId, setOpenId] = useState(FAQS[0].id);

  const toggle = (id) => setOpenId((current) => (current === id ? null : id));

  return (
    <section className={`${styles.section} py-10`}>
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-900">
          Frequently asked questions
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Condition grades, warranties, refunds and how we vet refurbishers.
        </p>
      </header>

      <div className="mx-auto max-w-3xl divide-y divide-ink-200/70 overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card">
        {FAQS.map((faq) => {
          const expanded = openId === faq.id;
          return (
            <div key={faq.id}>
              <h2>
                <button
                  type="button"
                  onClick={() => toggle(faq.id)}
                  aria-expanded={expanded}
                  aria-controls={`faq-panel-${faq.id}`}
                  id={`faq-button-${faq.id}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-ink-50"
                >
                  <span className="text-[15px] font-semibold text-ink-900 md:text-base">
                    {faq.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink-200 text-ink-500 transition duration-300 ${
                      expanded ? "rotate-180 bg-brand-50 text-brand-600" : ""
                    }`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="m6 9 6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              </h2>

              <div
                id={`faq-panel-${faq.id}`}
                role="region"
                aria-labelledby={`faq-button-${faq.id}`}
                hidden={!expanded}
                className="px-5 pb-5"
              >
                {faq.answer}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-ink-500">
        Still stuck?{" "}
        <Link
          to="/inbox"
          className="font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
        >
          Message us from your inbox
        </Link>{" "}
        and we will get back to you.
      </p>
    </section>
  );
};

export default FAQPage;
