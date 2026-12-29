const express = require("express");
const router = express.Router();
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");
const { isAuthenticated } = require("../middleware/auth");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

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

    const myPayment = await stripe.paymentIntents.create({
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
