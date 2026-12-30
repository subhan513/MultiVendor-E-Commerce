const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const ShopToken = require("../middleware/sendToken.js");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isSellerAuthenticated, isAuthenticated, isAdmin } = require("../middleware/auth");
const { upload, uploadSingle, cloudinary } = require("../cloudinary");
const Shop = require("../model/shop");
const ErrorHandler = require("../utils/ErrorHandler");
const { clearCookieOptions } = require("../utils/cookieOptions.js");

const createActivationToken = (seller) => {
  return jwt.sign(seller, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};



// CREATE SHOP
router.post("/shop-create", upload.single("avatar"), async (req, res, next) => {
  try {
    if (await Shop.findOne({ email: req.body.email })) {
      return next(new ErrorHandler("Seller exists", 400));
    }

    let avatar = {};

    if (req.file) {
      const result = await uploadSingle(req.file, "shops");
      avatar = {
        url: result.secure_url,
        public_id: result.public_id,
      };
    }

    const seller = { ...req.body, avatar };

    const token = createActivationToken(seller);
    const url = `${process.env.FRONTEND_URL}/seller/activation/${token}`;

    await sendMail({
      email: seller.email,
      subject: "Activate your ReCell seller account",
      message: `Hello ${seller.name || "there"}, click the link below to activate your shop:\n\n${url}\n\nThis link expires in 5 minutes.`,
    });

    // The message field is required: the frontend toasts res.data.message, so
    // omitting it renders an empty toast and the click looks like a no-op.
    res.status(201).json({
      success: true,
      message: `Almost there! We sent an activation link to ${seller.email}. Open it to finish creating your shop.`,
    });
  } catch (err) {
    next(new ErrorHandler(err.message, 400));
  }
});

router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;
      const newSeller = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET,
      );
      if (!newSeller) {
        return next(new ErrorHandler("invalid Token", 400));
      }
      const { name, email, password, avatar, zipCode, address, phoneNumber } =
        newSeller;
      let seller = await Shop.findOne({ email });
      if (seller) {
        return next(
          new ErrorHandler("A shop with this email already exists", 409),
        );
      }
      seller = await Shop.create({
        name,
        email,
        password,
        avatar,
        zipCode,
        address,
        phoneNumber,
      });
      ShopToken(seller, 201, res);
    } catch (error) {
      // Previously this only logged, so the request never got a response.
      next(new ErrorHandler(error.message, 400));
    }
  }),
);


router.post("/shop-login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(
        new ErrorHandler("Please provide both an email and a password", 400),
      );
    }
    const user = await Shop.findOne({ email }).select("+password");
    if (!user) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }
    ShopToken(user, 200, res);
  } catch (error) {
    // An empty catch here used to swallow the error and never send a
    // response, leaving the request hanging until the platform timed out.
    next(new ErrorHandler(error.message, 500));
  }
});
router.get(
  "/shop-logout",
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.clearCookie("seller_token", clearCookieOptions());
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// ================= UPDATE SHOP DETAILS =================
// The shop settings form has been posting here since it was written, but
// nothing served the path: the only other PUT on a shop replaces the avatar
// and rejects a request with no file. So saving a shop's name, address or
// description answered 404, and the seller saw "Route not found" with no way
// to correct their own listing details.
//
// Only the fields the form owns are writable. Email is not among them: it is
// the login identity and was confirmed by an activation link, so changing it
// here would hand over an account without re-verifying the new address.
// Neither are role, balance or verification status, which belong to the
// platform rather than the seller.
router.put(
  "/update-seller-info",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const shop = await Shop.findById(req.seller._id);

    if (!shop) {
      return next(new ErrorHandler("Shop not found", 404));
    }

    const text = (value) => (typeof value === "string" ? value.trim() : "");

    const name = text(req.body.name);
    const address = text(req.body.address);
    const zipCode = text(req.body.zipCode);
    const phoneNumber = text(req.body.phoneNumber);
    const description = text(req.body.description);

    // The schema marks these required, and Mongoose would otherwise reject
    // the save with a message written for a developer, not a shopkeeper.
    const missing = Object.entries({
      "shop name": name,
      address,
      "zip code": zipCode,
      "phone number": phoneNumber,
    })
      .filter(([, value]) => !value)
      .map(([label]) => label);

    if (missing.length) {
      return next(
        new ErrorHandler(`Please provide your ${missing.join(", ")}.`, 400),
      );
    }

    shop.name = name;
    shop.address = address;
    shop.zipCode = zipCode;
    shop.phoneNumber = phoneNumber;
    shop.description = description;

    await shop.save();

    // The seller is reading their own record here, so the full document is
    // theirs to see. `seller` is the key the dashboard reads; `shop` is kept
    // beside it because the avatar route already answers with both.
    res.status(200).json({
      success: true,
      message: "Shop details saved",
      seller: shop,
      shop,
    });
  }),
);

router.put(
  "/update-shop-profile",
  isSellerAuthenticated,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const shop = await Shop.findById(req.seller._id);

      if (!shop) {
        return next(new ErrorHandler("Shop not found", 404));
      }

      // uploadSingle reads file.buffer, so an absent upload threw a
      // TypeError instead of reporting a missing file.
      if (!req.file) {
        return next(new ErrorHandler("Please choose an image to upload", 400));
      }

      const result = await uploadSingle(req.file, "shops");

      // Only remove the previous image once the replacement has uploaded,
      // otherwise a failed upload leaves the shop with no avatar at all.
      const previousPublicId = shop.avatar?.public_id;

      shop.avatar = {
        url: result.secure_url,
        public_id: result.public_id,
      };

      await shop.save();

      if (previousPublicId) {
        await cloudinary.uploader
          .destroy(previousPublicId)
          .catch((e) => console.error("Old avatar cleanup failed:", e.message));
      }

      res.status(200).json({
        success: true,
        message: "Shop profile updated",
        shop,
        seller: shop,
      });
    } catch (err) {
      next(new ErrorHandler(err.message, 500));
    }
  }
);

// DELETE SHOP
// This route previously had no auth middleware at all, so any anonymous
// caller could permanently delete any seller account by id.
router.delete(
  "/delete-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const shop = await Shop.findById(req.params.id);

    // findById returns null for an unknown id, so the avatar lookup below
    // used to throw a TypeError instead of reporting "not found".
    if (!shop) {
      return next(new ErrorHandler("No seller found with this id", 404));
    }

    if (shop.avatar?.public_id) {
      await cloudinary.uploader.destroy(shop.avatar.public_id);
    }

    await shop.deleteOne();

    res.status(200).json({
      success: true,
      message: "Seller deleted successfully",
    });
  }),
);


router.put(
  "/update-payment-methods",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { withDrawMethod } = req.body;
      const seller = await Shop.findByIdAndUpdate(req.seller._id, {
        withDrawMethod,
      });
      res.status(201).json({
        success: true,
        seller,
        message: "WithDraw Method Added Successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);
router.delete(
  "/delete-withdraw-method",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);
      seller.withDrawMethod = null;
      await seller.save();
      res.status(201).json({
        success: true,
        message: "WithDraw Method Deleted Successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);


router.get(
  "/getAllsellers",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const sellers = await Shop.find({}).sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        sellers,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);
router.get(
  "/getSeller",
  isSellerAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);
      if (!seller) {
        return next(new ErrorHandler("User does not Found", 400));
      }
      res.status(200).json({
        success: true,
        message: "Home Page",
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

// PUBLIC SHOP PROFILE
// This used to return the whole document, which meant an unauthenticated
// caller received the seller's email, phone, zip code, available balance,
// withdraw method and full transaction history. Only the fields a shopper
// needs to judge a storefront are selected now.
const PUBLIC_SHOP_FIELDS =
  "name description address avatar createdAt verificationStatus verifiedAt";

router.get(
  "/get-shop-info/:id",
  catchAsyncErrors(async (req, res, next) => {
    const shop = await Shop.findById(req.params.id).select(PUBLIC_SHOP_FIELDS);

    // findById resolves to null for an unknown id, which used to be sent as
    // a 200 with `shop: null` and left the page in a loading-forever state.
    if (!shop) {
      return next(new ErrorHandler("No shop found with this id", 404));
    }

    res.status(200).json({
      success: true,
      shop,
    });
  }),
);

// VERIFY / REJECT A REFURBISHER — admin only.
// The Verified Refurbisher badge is the platform's own contribution to trust,
// so it has to be granted by a human review rather than earned by signing up.
router.put(
  "/verify-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const { verificationStatus, verificationNote } = req.body;
    const allowed = ["pending", "verified", "rejected"];

    if (!allowed.includes(verificationStatus)) {
      return next(
        new ErrorHandler(
          `verificationStatus must be one of: ${allowed.join(", ")}`,
          400,
        ),
      );
    }

    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return next(new ErrorHandler("No seller found with this id", 404));
    }

    shop.verificationStatus = verificationStatus;
    shop.verifiedAt = verificationStatus === "verified" ? new Date() : undefined;
    if (typeof verificationNote === "string") {
      shop.verificationNote = verificationNote.trim();
    }

    await shop.save({ validateModifiedOnly: true });

    res.status(200).json({
      success: true,
      message: `Seller marked as ${verificationStatus}`,
      shop: {
        _id: shop._id,
        verificationStatus: shop.verificationStatus,
        verifiedAt: shop.verifiedAt,
        verificationNote: shop.verificationNote,
      },
    });
  }),
);

module.exports = router;