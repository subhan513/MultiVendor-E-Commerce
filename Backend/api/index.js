/**
 * Vercel serverless entrypoint.
 *
 * Vercel discovers a function by its file path: anything under `api/` becomes
 * one, with no builder and no build step to configure. That matters here
 * because the previous setup used the legacy `builds` + `routes` schema in
 * vercel.json, and recent CLI versions fail it in under a second with
 * "Cannot read properties of undefined (reading 'fsPath')" — the builder never
 * resolves the entrypoint, so nothing downstream even runs.
 *
 * `server.js` exports the Express app and only binds a port when it is not
 * running on Vercel, so requiring it here starts the cached database
 * connection and hands back a handler, which is exactly what the platform
 * expects.
 *
 * Routing stays in Express. vercel.json rewrites every path to this function
 * and the original URL is preserved, so `/api/v2/product/getallproducts` is
 * matched by the same router that serves it locally.
 */
module.exports = require("../server.js");
