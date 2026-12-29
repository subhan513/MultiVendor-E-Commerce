/**
 * Safe extraction of a human-readable message from an axios error.
 *
 * Why this exists: the API has historically returned HTML error pages for some
 * failures, and network failures produce an error with no `response` at all.
 * Reading `error.response.data.message` directly therefore either throws a
 * TypeError or yields `undefined`, which renders an empty toast — the click
 * looks like it did nothing. Always route errors through this helper.
 */
export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  // No response at all: offline, DNS failure, CORS block, or timeout.
  if (!error?.response) {
    if (error?.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }
    if (error?.message === "Network Error") {
      return "Cannot reach the server. Check your connection and try again.";
    }
    return error?.message || fallback;
  }

  const { status, data } = error.response;

  // Normal case: JSON body shaped { success, message }.
  if (data && typeof data === "object") {
    const message = data.message || data.error;
    if (typeof message === "string" && message.trim()) return message.trim();
  }

  // Degenerate case: the server returned HTML or plain text. Never surface
  // markup to the user — fall back to a status-derived message.
  if (typeof data === "string" && data.trim()) {
    const looksLikeMarkup = /<\/?[a-z][\s\S]*>/i.test(data);
    if (!looksLikeMarkup && data.length < 200) return data.trim();
  }

  return statusMessage(status) || fallback;
};

const statusMessage = (status) =>
  ({
    400: "That request wasn't valid. Please check the details and try again.",
    401: "Please sign in to continue.",
    403: "You don't have permission to do that.",
    404: "We couldn't find what you were looking for.",
    409: "That already exists.",
    413: "That file is too large. Please upload a smaller one.",
    429: "Too many attempts. Please wait a moment and try again.",
    500: "The server ran into a problem. Please try again shortly.",
    502: "The server is unreachable right now. Please try again shortly.",
    503: "The service is temporarily unavailable. Please try again shortly.",
    504: "The server took too long to respond. Please try again.",
  })[status];

export default getApiErrorMessage;
