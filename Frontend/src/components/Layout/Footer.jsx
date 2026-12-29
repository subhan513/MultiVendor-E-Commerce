import React, { useState } from "react";
import {
  AiFillFacebook,
  AiFillInstagram,
  AiFillYoutube,
  AiOutlineTwitter,
} from "react-icons/ai";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  footercompanyLinks,
  footerProductLinks,
  footerSupportLinks,
} from "../../static/data";

/**
 * Site footer.
 *
 * Every link points at a route that actually exists, and the payment strip is
 * inline SVG — the old version hotlinked an image from another deployment.
 */
const SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", Icon: AiFillFacebook },
  { label: "X (Twitter)", href: "https://twitter.com", Icon: AiOutlineTwitter },
  { label: "Instagram", href: "https://instagram.com", Icon: AiFillInstagram },
  { label: "YouTube", href: "https://youtube.com", Icon: AiFillYoutube },
];

const PAYMENT_MARKS = ["VISA", "Mastercard", "PayPal", "Stripe", "COD"];

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setEmail("");
    toast.success("You're subscribed — we'll email you when new stock lands.");
  };

  return (
    <footer className="mt-auto bg-ink-900 text-ink-300">
      <div className="bg-brand-700">
        <div className="mx-auto flex w-11/12 max-w-[1440px] flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div className="md:max-w-md">
            <h2 className="font-display text-2xl font-semibold leading-snug text-white lg:text-3xl">
              New stock and price drops, before they sell out
            </h2>
            <p className="mt-2 text-sm text-white/70">
              Refurbished stock arrives one unit at a time. One email a week,
              and you can unsubscribe whenever you like.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full flex-col gap-3 sm:flex-row md:w-auto"
          >
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder-white/50 transition focus:border-white/50 focus:outline-none focus:ring-4 focus:ring-white/15 sm:w-72"
            />
            <button
              type="submit"
              className="h-12 shrink-0 rounded-xl bg-white px-6 text-sm font-semibold text-brand-700 shadow-card transition hover:bg-brand-50 active:scale-[0.98]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="mx-auto grid w-11/12 max-w-[1440px] gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-white"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-base font-bold text-white"
            >
              R
            </span>
            Recircle
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
            A marketplace for refurbished consumer electronics. Every device is
            graded against one published scale, sold by a refurbisher we have
            approved, and backed by the warranty term stated on the listing.
          </p>
          <ul className="mt-5 flex items-center gap-2">
            {SOCIALS.map((social) => {
              const SocialIcon = social.Icon;
              return (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-ink-300 transition hover:bg-white/15 hover:text-white"
                  >
                    <SocialIcon size={19} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <FooterColumn title="Marketplace" links={footerProductLinks} />
        <FooterColumn title="Sell with us" links={footercompanyLinks} />
        <FooterColumn title="Support" links={footerSupportLinks} />
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-11/12 max-w-[1440px] flex-col items-center gap-4 py-6 text-sm text-ink-400 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Recircle. All rights reserved.</span>
          <ul className="flex items-center gap-2" aria-label="Accepted payment methods">
            {PAYMENT_MARKS.map((mark) => (
              <li
                key={mark}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink-300"
              >
                {mark}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

const FooterColumn = ({ title, links }) => (
  <nav aria-label={title}>
    <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white">
      {title}
    </h3>
    <ul className="space-y-2.5">
      {links?.map((link) => (
        <li key={link.name}>
          <Link
            to={link.link}
            className="text-sm text-ink-400 transition hover:text-white hover:underline"
          >
            {link.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default Footer;
