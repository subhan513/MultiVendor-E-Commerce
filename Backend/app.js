const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const errorMiddleware = require("./middleware/error.js");
const connectDatabase = require("./db/Database.js");

const app = express();

// Trust Vercel's proxy so secure cookies and req.protocol behave correctly.
app.set("trust proxy", 1);

// Controllers
const user = require("./controllers/user.js");
const shop = require("./controllers/shop.js");
const product = require("./controllers/product.js");
const event = require("./controllers/event.js");
const couponCode = require("./controllers/couponCode.js");
const payment = require("./controllers/payment.js");
const order = require("./controllers/order.js");
const conversation = require("./controllers/conversation.js");
const message = require("./controllers/messages.js");
const withdraw = require("./controllers/withdraw.js");

/* ------------------------------------------------------------------ CORS */

// A single hardcoded origin breaks every Vercel preview deployment and local
// dev, so resolve the allow-list at request time instead.
const STATIC_ALLOWED_ORIGINS = [
  process.env.FRONTEND_URL,
  process.env.CLIENT_URL,
  "https://multi-vendor-e-commerce-zrmx.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:3000",
].filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (STATIC_ALLOWED_ORIGINS.includes(origin)) return true;
  // Any Vercel deployment of this project (preview URLs are generated per push).
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.vercel\.app$/i.test(origin);
};

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no Origin header (curl, health checks, server-to-server)
      // are not subject to the browser's same-origin policy.
      if (!origin) return callback(null, true);
      if (isAllowedOrigin(origin)) return callback(null, true);
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    // Credentials require echoing the specific origin, never "*".
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

/* ------------------------------------------------------------ Middleware */

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

/* ------------------------------------------------- Database readiness */

/**
 * Wait for the database before running any API handler.
 *
 * Connecting at import time is fire-and-forget, so on a serverless cold start
 * the handler runs first, Mongoose buffers the query, and it fails with
 * "Operation `x.find()` buffering timed out after 10000ms" — which is exactly
 * what /getallproducts and /getallevents returned in production. A warm
 * instance happened to succeed, making it look intermittent.
 *
 * connectDatabase() caches its promise, so after the first call this resolves
 * immediately and adds no measurable latency.
 */
app.use("/api", async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

/* ------------------------------------------------------------ API routes */

app.use("/api/v2/payment", payment);
app.use("/api/v2/order", order);
app.use("/api/v2/message", message);
app.use("/api/v2/user", user);
app.use("/api/v2/shop", shop);
app.use("/api/v2/product", product);
app.use("/api/v2/event", event);
app.use("/api/v2/coupon", couponCode);
app.use("/api/v2/conversation", conversation);
app.use("/api/v2/withdraw", withdraw);

/* ----------------------------------------------------------- Health/test */

app.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Multi Vendor E-Commerce API",
  });
});

app.get("/api/v2/health", (req, res) => {
  const mongoose = require("mongoose");
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.status(200).json({
    success: true,
    message: "OK",
    database: states[mongoose.connection.readyState] || "unknown",
  });
});

/* ------------------------------------------------------------- Not found */

// Without this, unknown API paths fall through to Express's default handler
// and return an HTML page, which the frontend cannot parse.
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

/* --------------------------------------------------------- Error handler */

// Must be mounted LAST and must be present: without it every
// next(new ErrorHandler(...)) returns an HTML error page instead of JSON,
// so the frontend reads `undefined` for the message and shows a blank toast.
app.use(errorMiddleware);

module.exports = app;
