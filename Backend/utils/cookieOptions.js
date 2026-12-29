/**
 * Cookie options shared by the token issuers and the logout handlers.
 *
 * A cookie can only be cleared by a Set-Cookie whose name, path, domain,
 * secure and sameSite attributes match those it was created with. Keeping the
 * two in one place stops logout from silently failing when they drift apart —
 * which is what happened when logout hardcoded `secure: true` while the
 * issuers derived it from NODE_ENV, so logout never worked over local http.
 *
 * Cross-site auth (frontend and API on different Vercel domains) requires
 * SameSite=None, and browsers only accept SameSite=None together with Secure.
 */
const isProduction = () => process.env.NODE_ENV === "production";

const baseCookieOptions = () => ({
  httpOnly: true,
  path: "/",
  sameSite: isProduction() ? "none" : "lax",
  secure: isProduction(),
});

const authCookieOptions = () => ({
  ...baseCookieOptions(),
  expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
});

const clearCookieOptions = () => ({
  ...baseCookieOptions(),
  expires: new Date(0),
  maxAge: 0,
});

module.exports = {
  isProduction,
  baseCookieOptions,
  authCookieOptions,
  clearCookieOptions,
};
