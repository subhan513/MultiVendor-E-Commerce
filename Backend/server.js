const path = require("path");
const dotenv = require("dotenv");

// Load env vars first. On Vercel these come from the dashboard, so a missing
// local file is expected and must not be treated as an error.
dotenv.config({ path: path.resolve(__dirname, "config/.env") });
dotenv.config(); // also pick up a plain .env if present

const app = require("./app");
const connectDatabase = require("./db/Database.js");

// Kick off the connection. It is cached, so repeated serverless cold starts
// reuse one connection rather than opening a new one each invocation.
connectDatabase().catch((err) => {
  console.error("Initial database connection failed:", err.message);
});

// Vercel invokes the exported handler; it must not bind a port there.
const isServerless = Boolean(process.env.VERCEL);

if (!isServerless) {
  const PORT = process.env.PORT || 8000;

  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  process.on("unhandledRejection", (err) => {
    console.error(`Unhandled rejection: ${err?.message}`);
    server.close(() => process.exit(1));
  });

  process.on("uncaughtException", (err) => {
    console.error(`Uncaught exception: ${err?.message}`);
    process.exit(1);
  });
} else {
  // In serverless, log rather than kill the process: tearing down the runtime
  // on a single bad request would fail every other in-flight request too.
  process.on("unhandledRejection", (err) => {
    console.error(`Unhandled rejection: ${err?.message}`);
  });
}

module.exports = app;
