const express = require("express");
const router = express.Router();
const Product = require("../model/product");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { upload, cloudinary, uploadMultiple } = require("../cloudinary");
const Shop = require("../model/shop");
const ErrorHandler = require("../utils/ErrorHandler");
const {
  isSellerAuthenticated,
  isAuthenticated,
  isAdmin,
} = require("../middleware/auth");
const Order = require("../model/order");
const {
  publicShop,
  withPublicShops,
} = require("../utils/publicShop");
/**
 * The functional tests a seller may claim, mirroring the published list in
 * Frontend/src/static/refurbished.js. Kept here as well because the API cannot
 * trust the client: anything not on this list is dropped rather than stored, so
 * a listing can never display a test the platform does not recognise.
 */
const FUNCTIONAL_CHECKS = [
  "powers-on",
  "no-cracks",
  "charging",
  "buttons",
  "audio",
  "wireless",
  "touchscreen",
  "cameras",
  "biometrics",
  "cellular",
  "original-display",
  "keyboard",
  "webcam",
  "ports",
  "thermals",
  "disc-drive",
  "video-out",
  "shutter",
  "optics",
  "autofocus",
  "factory-reset",
];

/**
 * Accepts the checks as either a repeated multipart field (an array) or a
 * single value, keeps only recognised ones, and removes duplicates.
 */
const normaliseFunctionalChecks = (value) => {
  const incoming = Array.isArray(value) ? value : value ? [value] : [];
  return [
    ...new Set(
      incoming
        .map((item) => String(item).trim())
        .filter((item) => FUNCTIONAL_CHECKS.includes(item)),
    ),
  ];
};

router.post(
  "/create-product",
  // Without this guard any caller could create a product under any shop
  // simply by posting that shop's id.
  isSellerAuthenticated,
  upload.array("images"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      // Trust the authenticated seller, not a client-supplied shopId.
      const shopId = req.seller?._id || req.body.shopId;
      const shop = await Shop.findById(shopId);

      if (!shop) {
        return next(new ErrorHandler("Shop not found", 404));
      }

      if (!Array.isArray(req.files) || req.files.length === 0) {
        return next(
          new ErrorHandler("Please upload at least one product image", 400),
        );
      }

      // Grading is what a pre-owned listing needs; brand-new stock has no
      // wear to disclose. So the grade is enforced for `refurbished` only,
      // which keeps sellers of new inventory from being locked out while
      // still leaving no refurbished listing ungraded.
      const CONDITION_GRADES = [
        "like-new",
        "excellent",
        "good",
        "fair",
        "for-parts",
      ];
      const listingType =
        req.body.listingType === "refurbished" ? "refurbished" : "new";

      if (
        listingType === "refurbished" &&
        !CONDITION_GRADES.includes(req.body.condition)
      ) {
        return next(
          new ErrorHandler(
            "Select the device condition grade before publishing this listing",
            400,
          ),
        );
      }

      const results = await uploadMultiple(req.files, "ecommerce_uploads");
      const images = results.map((result) => ({
        public_id: result.public_id,
        url: result.secure_url,
      }));

      const productData = {
        ...req.body,
        // Normalised, never trusted raw: an unknown value would otherwise
        // fail schema validation with an unhelpful message.
        listingType,
        functionalChecks: normaliseFunctionalChecks(req.body.functionalChecks),
        images,
        // Only the public fields are embedded. New listings then carry nothing
        // sensitive at rest, so the read-time narrowing is a second line of
        // defence rather than the only one.
        shop: publicShop(shop.toObject ? shop.toObject() : shop),
        shopId: shop._id,
      };

      // Brand-new stock has no wear to grade. Dropping these keeps a stale
      // value from a previous form state out of the document, so a "new"
      // listing can never render a condition badge it did not earn.
      if (listingType === "new") {
        delete productData.condition;
        delete productData.conditionNotes;
        delete productData.batteryHealth;
        // Unused stock has not been inspected and restored; claiming tests on
        // it would say the opposite of what "brand new" means.
        productData.functionalChecks = [];
      }

      const product = await Product.create(productData);

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        product,
      });
    } catch (error) {
      // This read `error.response.data.message`, an axios-shaped path that
      // does not exist on a server-side error, so the catch itself threw a
      // TypeError and the real failure was never reported.
      return next(new ErrorHandler(error.message, 400));
    }
  }),
);

router.get(
  "/get-all-products/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await Product.find({ shopId: req.params.id });
      res.status(200).json({
        success: true,
        products: withPublicShops(products),
      });
    } catch (error) {
      next(new ErrorHandler(error.message, 500));
    }
  }),
);

router.get(
  "/getallproducts",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await Product.find({});

      res.status(200).json({
        success: true,
        // The embedded shop copy carries the seller's email, phone, balance
        // and transactions. This endpoint needs no authentication.
        products: withPublicShops(products),
        message: "Products are fetched successfully",
      });
    } catch (error) {
      // A blanket message here hid the real cause of every failure.
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

router.delete(
  "/delete-product/:id",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productData = await Product.findById(req.params.id);
      if (!productData) {
        return next(new ErrorHandler("Product Not Found", 400));
      }
      for (const image of productData.images) {
        if(image.public_id){
        await cloudinary.uploader.destroy(image.public_id);
        }
      }
      const product = await Product.findByIdAndDelete(req.params.id);
      res.status(200).json({
        success: true,
        message: "Product Deleted Successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

router.put(
  "/create-new-review",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { user, rating, message, productId, orderId } = req.body;
    console.log(productId);
    console.log("Received productId:", productId);
    const product = await Product.findById(productId);
    console.log("Found product:", productId);
    if (!product) return next(new ErrorHandler("Product not found", 404));

    const review = { user, rating, message, productId };

    const isReviewed = product.reviews.find(
      (rev) => rev.user._id === req.user._id,
    );

    if (isReviewed) {
      product.reviews.forEach((rev) => {
        if (rev.user?._id === req.user._id) {
          rev.rating = rating;
          rev.message = message;
          rev.user = user;
        }
      });
    } else {
      product.reviews.push(review);
    }

    product.ratings =
      product.reviews.reduce((acc, rev) => acc + rev.rating, 0) /
      product.reviews.length;

    await product.save({ validateBeforeSave: false });

    // Update order cart item
    await Order.findByIdAndUpdate(
      orderId,
      { $set: { "cart.$[elem].isReviewed": true } },
      { arrayFilters: [{ "elem._id": productId }], new: true },
    );

    res.status(200).json({
      success: true,
      message: "Reviewed successfully!",
    });
  }),
);

router.get(
  "/admin-all-products",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await Product.find().sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        products,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);
module.exports = router;
