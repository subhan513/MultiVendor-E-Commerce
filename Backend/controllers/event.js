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

      // Same rule as a product listing: an ungraded device is the exact
      // information gap the marketplace exists to close.
      const CONDITION_GRADES = [
        "like-new",
        "excellent",
        "good",
        "fair",
        "for-parts",
      ];
      if (!CONDITION_GRADES.includes(req.body.condition)) {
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
        images,
        shop,
        shopId: shop._id,
      };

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
        events,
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
        events,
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
