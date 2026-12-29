# Multi-Vendor E-Commerce

A multi-vendor marketplace: customers browse and buy, sellers run their own
shop dashboard, and an admin oversees users, sellers, orders and payouts.

| Part | Stack | Deploys to |
| --- | --- | --- |
| `Frontend/` | React 19, Vite 7, Tailwind v4, Redux Toolkit, React Router 7 | Vercel (static) |
| `Backend/` | Express 5, Mongoose 9, Cloudinary, Stripe, Nodemailer | Vercel (serverless) |
| `socket/` | Express + Socket.IO | **Not Vercel** — see below |

## What this marketplace sells

Its flagship positioning is **certified refurbished consumer electronics**, but
sellers carry mixed inventory, so every listing declares a `listingType` of
`refurbished` or `new` (defaulting to `new`).

**Why grading exists.** A buyer cannot inspect a used device before paying, so
price alone carries no information about quality — the classic "market for
lemons" problem (Akerlof, 1970). A seller star-rating does not close it on its
own: adverse selection persists in used-electronics markets that already have
feedback systems (Ghose, *Internet Exchanges for Used Goods*, MIS Quarterly),
which is why the mechanism here is structured product diagnostics rather than
more review stars.

So a `refurbished` listing must publish a condition grade from a fixed,
platform-defined scale — `like-new`, `excellent`, `good`, `fair`, `for-parts` —
and may also report warranty term, battery health, a masked serial and the
wear in writing. A `new` listing has no wear to disclose, so the grade does not
apply and the create controllers strip `condition`, `conditionNotes` and
`batteryHealth` from it.

The scale lives in **one** place, `Frontend/src/static/refurbished.js`, which
drives the seller form, the cards, the product page, the listing filters and
the FAQ. Keeping it single-sourced is what stops the scale a shopper is shown
from drifting away from the vocabulary the API enforces.

**Seller verification** is the platform's own half of that bargain: a grade
only means something if the shop behind it has been checked. Shops carry a
`verificationStatus` (`pending` / `verified` / `rejected`), default `pending`,
granted by an admin through `PUT /api/v2/shop/verify-seller/:id`. A shop can
list while pending; it just does not wear the badge.

## Architecture notes

**Auth** uses httpOnly cookies (`token` for customers, `seller_token` for
sellers). Because the frontend and API sit on different origins, the cookies
require `SameSite=None; Secure` in production, which is why `NODE_ENV` must be
`production` on the deployed API. Cookie attributes are centralised in
`Backend/utils/cookieOptions.js` so the issuing and clearing code cannot drift
apart — a mismatch there makes logout silently fail.

**Errors** are normalised by `Backend/middleware/error.js`, mounted last in
`app.js`. Every failure must leave the API as JSON `{ success: false, message }`.
If that middleware is ever unmounted, Express returns HTML error pages, the
frontend reads `undefined` for the message, and the UI shows blank toasts —
which looks to users like buttons that do nothing. On the client, always read
errors through `Frontend/src/utils/apiError.js`.

**Public shop data.** `GET /shop/get-shop-info/:id` is unauthenticated, so it
selects only the fields a shopper needs. It previously returned the whole
document, which exposed the seller's email, phone, zip code, available balance,
withdraw method and full transaction history to anyone with a shop id.

**Uploads** go to Cloudinary. Multer is configured with `memoryStorage`, so
handlers receive `file.buffer` and **not** `file.path`; use the `uploadSingle` /
`uploadMultiple` helpers in `Backend/cloudinary.js`.

## Realtime chat

`socket/` needs long-lived WebSocket connections, which Vercel's serverless
functions do not provide. Deploy it separately (Render, Railway, Fly.io, …) and
point the frontend at it with `VITE_SOCKET_URL`. Until that variable is set,
chat falls back to its local default and messaging will not work in production.

## Local development

```bash
# API — http://localhost:8000
cd Backend && npm install && cp .env.example .env   # fill in the values
npm run dev

# Realtime — http://localhost:4000
cd socket && npm install && npm start

# Storefront — http://localhost:5173
cd Frontend && npm install && npm run dev
```

## Environment variables

Each package ships a `.env.example` listing exactly the variables its code
reads. Copy it to `.env` locally; in production set the same keys in the
Vercel project settings.

- `Backend/.env.example` — database, JWT and activation secrets, Cloudinary,
  SMTP, Stripe, and `FRONTEND_URL` (used both for CORS and for the activation
  links sent by email).
- `Frontend/.env.example` — `VITE_SERVER_URL` (API base, including `/api/v2`),
  `VITE_BACKEND_URL`, `VITE_SOCKET_URL`.
- `socket/.env.example` — `PORT`, optional `SOCKET_ALLOWED_ORIGIN`.

CORS on the API allows `FRONTEND_URL`, `CLIENT_URL`, localhost dev ports and
any `*.vercel.app` origin, so preview deployments work without reconfiguration.

## Known product decisions to settle

- **Currency mismatch.** Stripe charges in `PAYMENT_CURRENCY` (default `PKR`,
  preserving existing behaviour) while the storefront renders every price with
  a `$`. Pick one and make both agree.
- **Email case sensitivity.** `email` is a unique index, but intentionally not
  lowercased: Mongoose applies `lowercase` to queries as well as saves, so
  enabling it would stop existing mixed-case accounts from matching at login.
  Normalising it needs a one-off data migration first.
