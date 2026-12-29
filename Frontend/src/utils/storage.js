/**
 * Safe localStorage access.
 *
 * Reducers seed their initial state from localStorage at module-evaluation
 * time, so a bare `JSON.parse(localStorage.getItem(key))` throws before React
 * mounts and white-screens the whole app. That happens with corrupt or
 * truncated values, and the read itself throws outright in private-browsing
 * modes and when storage is disabled by policy.
 */

export const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === "undefined") return fallback;

    const parsed = JSON.parse(raw);

    // Guard the shape too: a stored scalar where an array is expected would
    // break every `.map`/`.filter` downstream.
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;

    return parsed ?? fallback;
  } catch {
    // Drop the unusable value so it cannot fail again on the next load.
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage unavailable; nothing to clean up */
    }
    return fallback;
  }
};

export const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage disabled. Persistence is a convenience here,
    // so failing to save must never break the action the user just took.
  }
};

export const removeKey = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
};
