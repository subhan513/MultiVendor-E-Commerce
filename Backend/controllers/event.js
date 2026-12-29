const express = require("express");
const router = express.Router();

const Event = require("../model/event");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const Shop = require("../model/shop");
const { upload, cloudinary, uploadMultiple } = require("../cloudinary");
const {
  isSellerAuthenticated,
  isAdmin,
  isAuthenticated,
} = require("../middleware/auth");
const ErrorHandler = require("../utils/ErrorHandler");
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
  "/create-event",
  // Was unguarded: any caller could create an event under any shop.
  isSellerAuthenticated,
  upload.array("images"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      // Trust the authenticated seller over a client-supplied shopId.
      const shopId = req.seller?._id || req.body.shopId;
      const shop = await Shop.findById(shopId);

      if (!shop) {
        return next(new ErrorHandler("Shop not found", 404));
      }

      // uploadMultiple maps over req.files, so an absent array threw here.
      if (!Array.isArray(req.files) || req.files.length === 0) {
        return next(
          new ErrorHandler("Please upload at least one event image", 400),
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
            "Select the device condition grade before publishing this event",
            400,
          ),
        );
      }

      const results = await uploadMultiple(req.files, "ecommerce_uploads");
      const images = results.map((result) => ({
        public_id: result.public_id,
        url: result.secure_url,
      }));

      const eventData = {
        ...req.body,
        // Normalised, never trusted raw: an unknown value would otherwise
        // fail schema validation with an unhelpful message.
        listingType,
        functionalChecks: normaliseFunctionalChecks(req.body.functionalChecks),
        images,
        shop: publicShop(shop.toObject ? shop.toObject() : shop),
        shopId: shop._id,
      };

      // Brand-new stock has no wear to grade. Dropping these keeps a stale
      // value from a previous form state out of the document, so a "new"
      // listing can never render a condition badge it did not earn.
      if (listingType === "new") {
        delete eventData.condition;
        delete eventData.conditionNotes;
        delete eventData.batteryHealth;
        // Unused stock has not been inspected and restored; claiming tests on
        // it would say the opposite of what "brand new" means.
        eventData.functionalChecks = [];
      }

      const event = await Event.create(eventData);

      res.status(201).json({
        success: true,
        message: "Event created successfully",
        event,
      });
    } catch (error) {
      // Reporting the real reason instead of a blanket "Something went Wrong"
      // is what lets the UI show an actionable message.
      return next(new ErrorHandler(error.message, 400));
    }
  }),
);

router.get(
  "/getallevents",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const events = await Event.find();
      res.status(201).json({
        success: true,
        events: withPublicShops(events),
      });
    } catch (error) {
      // A blanket message here hid the real cause of every failure.
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);
router.get(
  "/get-all-events/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const events = await Event.find({ shopId: req.params.id });
      res.status(201).json({
        success: true,
        events: withPublicShops(events),
      });
    } catch (error) {
      return next(new ErrorHandler(error, 400));
    }
  }),
);

router.delete(
  "/delete-event/:id",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productId = req.params.id;
      const eventData = await Event.findById(productId);
      if (!eventData) {
        return next(new ErrorHandler("Event is not found", 500));
      }
      for (const  image of eventData.images) {
        if(image.public_id){
          await cloudinary.uploader.destroy(image.public_id);
        }
      }
      const event = await Event.findByIdAndDelete(productId);
      res.status(200).json({
        message: "Event is deleted SuccessFully",
        success: true,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);
router.get(
  "/admin-all-events",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const events = await Event.find().sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        events,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

module.exports = router;
