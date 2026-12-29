import React, { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import styles from "../styles/styles";

const FAQS = [
  {
    id: "returns",
    question: "What is your return policy?",
    answer:
      "If you are not satisfied with a purchase, you can return it within 30 days of delivery. Open the order from your profile, choose “Request a refund”, and the seller will confirm the return address. Refunds land back on the original payment method within 5–7 business days of the item being received.",
  },
  {
    id: "tracking",
    question: "How do I track my order?",
    answer:
      "Every order gets a tracking record. Sign in, open Profile → All orders and pick the order you want; the tracking page shows each status change from “Processing” to “Delivered”. You also get an email whenever the status changes.",
  },
  {
    id: "support",
    question: "How do I contact customer support?",
    answer:
      "You can message a seller directly from any product page, or use the Inbox in your profile for order-specific questions. For anything else, email support@multivendor.example and we reply within one business day.",
  },
  {
    id: "changes",
    question: "Can I change or cancel my order?",
    answer:
      "Orders can be cancelled while they are still in “Processing”. Once a seller marks an order as shipped it can no longer be changed, but you can still return it for a refund within 30 days of delivery.",
  },
  {
    id: "shipping",
    question: "Do you offer international shipping?",
    answer:
      "Shipping options are set per seller. The delivery options and estimated arrival date are shown at checkout once you enter your address, and orders over $100 ship free from participating stores.",
  },
  {
    id: "payments",
    question: "What payment methods do you accept?",
    answer:
      "We accept Visa, Mastercard, PayPal and Stripe-backed card payments, plus cash on delivery with participating sellers. Card details are handled by the payment provider and never stored on our servers.",
  },
  {
    id: "selling",
    question: "How do I start selling on the marketplace?",
    answer:
      "Create a seller account from “Create a shop”, verify your email, and add your first product from the seller dashboard. There is no listing fee — you only pay a commission once an item sells.",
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
          Orders, returns, payments and selling — answered.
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
                <p className="text-sm leading-relaxed text-ink-600">
                  {faq.answer}
                </p>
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
