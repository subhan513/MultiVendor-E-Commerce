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
        // Fail fast instead of hanging for the default 30s. Kept below the
        // platform's function timeout so a connection problem surfaces as a
        // clear message rather than an opaque gateway timeout.
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 20000,
        // Serverless instances are many and short-lived; a large pool per
        // instance exhausts the Atlas connection limit.
        maxPoolSize: 5,
        // Requests now await the connection (see app.js), so buffering should
        // never kick in; keep it short so a regression fails loudly.
        bufferCommands: false,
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
