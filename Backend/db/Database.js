const mongoose = require("mongoose");

/**
 * Cached connection.
 *
 * Each serverless invocation may run in a fresh module scope but reuses the
 * same process, so without this cache every cold start opens another
 * connection and the Atlas connection limit is eventually exhausted.
 */
let cached = global._mongooseCache;

if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

const connectDatabase = async () => {
  if (cached.conn) return cached.conn;

  const uri = process.env.DB_URL;

  if (!uri) {
    throw new Error(
      "DB_URL is not set. Add it to the environment before starting the server.",
    );
  }

  if (!cached.promise) {
    mongoose.set("strictQuery", true);

    cached.promise = mongoose
      .connect(uri, {
        // Fail fast instead of hanging the request for the default 30s.
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      })
      .then((m) => {
        console.log(`Connected to database: ${m.connection.name}`);
        return m;
      })
      .catch((err) => {
        // Clear the cached promise so the next request can retry rather than
        // being permanently poisoned by one transient failure.
        cached.promise = null;
        console.error(`Database connection error: ${err.message}`);
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDatabase;
