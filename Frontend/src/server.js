/**
 * API and realtime endpoints.
 *
 * All three are environment-driven so the same build can target local dev,
 * a Vercel preview and production. Set them in the Vercel project settings:
 *   VITE_SERVER_URL   e.g. https://<api-host>/api/v2
 *   VITE_BACKEND_URL  e.g. https://<api-host>/
 *   VITE_SOCKET_URL   e.g. https://<socket-host>/
 */
export const server =
  import.meta.env.VITE_SERVER_URL || "http://localhost:8000/api/v2";

export const backend_Url =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8000/";

/**
 * Realtime chat endpoint.
 *
 * This was hardcoded to http://localhost:4000/ in the chat components, which
 * shipped into the production bundle — every visitor's browser then tried to
 * open a socket to their own machine, so messaging never worked once
 * deployed. It must come from the environment.
 *
 * Note: the socket server needs a host that supports long-lived WebSocket
 * connections. Vercel's serverless functions do not, so deploy `socket/`
 * separately (Render, Railway, Fly.io, etc.) and point VITE_SOCKET_URL at it.
 */
export const socket_Url =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:4000/";

/** True when a realtime endpoint has been configured for this environment. */
export const isSocketConfigured = Boolean(
  import.meta.env.VITE_SOCKET_URL || import.meta.env.DEV,
);
