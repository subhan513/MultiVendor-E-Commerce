const ErrorHandler = require("../utils/ErrorHandler");

/**
 * Central error handler. Mounted last in app.js.
 *
 * Every failure must leave here as JSON shaped { success:false, message }.
 * The frontend reads `error.response.data.message`; if this handler is missing
 * or returns HTML, that expression is `undefined` and the UI shows a blank
 * toast, which looks to the user like the click did nothing.
 */
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  let error = err;

  error.statusCode = error.statusCode || 500;
  error.message = error.message || "Internal server error";

  // Wrong MongoDB ObjectId
  if (error.name === "CastError") {
    error = new ErrorHandler(
      `Resource not found. Invalid ${error.path}`,
      400,
    );
  }

  // Duplicate key
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {}).join(", ") || "field";
    error = new ErrorHandler(`${field} already exists`, 409);
  }

  // Mongoose schema validation
  if (error.name === "ValidationError") {
    const details = Object.values(error.errors || {})
      .map((e) => e.message)
      .join(". ");
    error = new ErrorHandler(details || "Invalid data supplied", 400);
  }

  // JWT problems
  if (error.name === "JsonWebTokenError") {
    error = new ErrorHandler(
      "Your request link is invalid. Please try again.",
      400,
    );
  }
  if (error.name === "TokenExpiredError") {
    error = new ErrorHandler(
      "Your request link has expired. Please request a new one.",
      400,
    );
  }

  // Multer upload problems
  if (error.name === "MulterError") {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "That image is too large. Images must stay under 4.2 MB in total for one upload."
        : error.code === "LIMIT_FILE_COUNT"
          ? "Too many images in one upload. Please send at most 8."
          : error.code === "LIMIT_UNEXPECTED_FILE"
            ? `Unexpected file field "${error.field}"`
            : "File upload failed. Please try again.";
    error = new ErrorHandler(message, 400);
  }

  // Rejected by the CORS origin check
  if (typeof error.message === "string" && error.message.startsWith("Origin not allowed by CORS")) {
    error = new ErrorHandler(error.message, 403);
  }

  // Malformed JSON body
  if (error.type === "entity.parse.failed") {
    error = new ErrorHandler("Malformed JSON in request body", 400);
  }
  if (error.type === "entity.too.large") {
    error = new ErrorHandler("Request payload is too large", 413);
  }

  const statusCode = error.statusCode || 500;

  // Server-side faults are worth logging; client mistakes are not.
  if (statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
