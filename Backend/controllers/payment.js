const express = require("express");
const router = express.Router();
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const { isAuthenticated } = require("../middleware/auth");
const Stripe = require("stripe");

/**
 * NOTE ON CURRENCY
 * This charges in `PAYMENT_CURRENCY` (default "PKR", preserving the previous
 * hardcoded behaviour) while the storefront renders every price with a "$"
 * sign. That mismatch is a product decision, not something to silently change
 * here, because switching it changes what customers are actually billed.
 * Set PAYMENT_CURRENCY=USD (and keep the UI as-is) or change the UI's symbol,
 * but make the two agree.
 */
const PAYMENT_CURRENCY = process.env.PAYMENT_CURRENCY || "PKR";

/**
 * Stripe is constructed on first use, not at module load.
 *
 * `require("stripe")(key)` throws immediately when the key is absent, and this
 * module is required by app.js at startup — so one missing environment
 * variable took down the whole API. Every route, not just checkout: the
 * process died before Express had finished wiring itself up, and the platform
 * reported it as a cold-start crash with nothing pointing at Stripe.
 *
 * Deferring it means a missing key costs exactly what it should: checkout
 * returns a clear 500 and says what is missing, while browsing, sign-in,
 * orders and the seller dashboard keep working.
 */
let client = null;

const stripeClient = () => {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new ErrorHandler(
      "Card payments are not configured on this server. Set STRIPE_SECRET_KEY.",
      500,
    );
  }
  client = Stripe(key);
  return client;
};

router.post(
  "/process",
  // Was unauthenticated: any caller could create payment intents against the
  // account. Checkout already requires a signed-in user.
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const amount = Number(req.body.amount);

    // Stripe expects a positive integer in the currency's smallest unit;
    // passing an unvalidated body value through produced opaque Stripe errors.
    if (!Number.isInteger(amount) || amount <= 0) {
      return next(
        new ErrorHandler("A valid payment amount is required", 400),
      );
    }

    const myPayment = await stripeClient().paymentIntents.create({
      amount,
      currency: PAYMENT_CURRENCY,
      metadata: {
        company: "E-commerce-Company",
        userId: String(req.user._id),
      },
    });

    res.status(201).json({
      success: true,
      client_secret: myPayment.client_secret,
    });
  }),
);

router.get(
  "/stripeapikey",
  catchAsyncErrors(async (req, res) => {
    // Publishable key: safe to expose, and the storefront needs it before
    // the customer has signed in, so this stays unauthenticated.
    res.status(200).json({ stripeApikey: process.env.STRIPE_API_KEY || "" });
  }),
);

module.exports = router;
