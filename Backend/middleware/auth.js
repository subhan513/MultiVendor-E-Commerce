const ErrorHandler = require("../utils/ErrorHandler.js");
const catchAsyncErrors = require("./catchAsyncErrors.js");
const jwt = require("jsonwebtoken");
const User = require("../model/user.js");
const Shop = require("../model/shop.js");

exports.isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new ErrorHandler("Please sign in to continue", 401));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  const user = await User.findById(decoded.id);

  // findById returns null if the account was deleted after the token was
  // issued. Without this check, downstream reads like `req.user.role` in
  // isAdmin throw a TypeError instead of reporting an auth failure.
  if (!user) {
    return next(
      new ErrorHandler("This account no longer exists. Please sign in again.", 401),
    );
  }

  req.user = user;
  next();
});

exports.isSellerAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const { seller_token } = req.cookies;

  if (!seller_token) {
    return next(new ErrorHandler("Please sign in to continue", 401));
  }

  const decoded = jwt.verify(seller_token, process.env.JWT_SECRET_KEY);
  const seller = await Shop.findById(decoded.id);

  if (!seller) {
    return next(
      new ErrorHandler("This shop no longer exists. Please sign in again.", 401),
    );
  }

  req.seller = seller;
  next();
});

exports.isAdmin =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(new ErrorHandler("Please sign in to continue", 401));
    }

    if (!roles.includes(req.user.role)) {
      // The original omitted the status code, so this surfaced as a 500
      // "Internal server error" rather than a 403.
      return next(
        new ErrorHandler(
          `A ${req.user.role} account cannot access this resource`,
          403,
        ),
      );
    }

    next();
  };
