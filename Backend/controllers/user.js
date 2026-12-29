const express = require("express");
const User = require("../model/user.js");
const jwt = require("jsonwebtoken");
const catchAsyncErrors = require("../middleware/catchAsyncErrors.js");
const ErrorHandler = require("../utils/ErrorHandler.js");
const { clearCookieOptions } = require("../utils/cookieOptions.js");
const { upload, uploadSingle, cloudinary } = require("../cloudinary.js");
const sendMail = require("../utils/sendMail.js");
const sendToken = require("../middleware/jwtToken.js");
const { isAuthenticated, isAdmin } = require("../middleware/auth.js");

const router = express.Router();

// ================= CREATE ACTIVATION TOKEN =================
const createActivationToken = (user) => {
  return jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};

// ================= CREATE USER =================
router.post("/create-user", upload.single("file"), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userEmail = await User.findOne({ email });
    if (userEmail) {
      return next(new ErrorHandler("User already exists", 400));
    }

    let avatarData = {};

    if (req.file) {
      const result = await uploadSingle(req.file, "users");

      avatarData = {
        url: result.secure_url,
        public_id: result.public_id,
      };
    }

    const user = {
      name,
      email,
      password,
      avatar: avatarData,
    };

    const activationToken = createActivationToken(user);

    const frontendUrl =
      process.env.FRONTEND_URL ||
      "https://multi-vendor-e-commerce-zrmx.vercel.app";

    const activationUrl = `${frontendUrl}/activation/${activationToken}`;

    await sendMail({
      email: user.email,
      subject: "Activate your account",
      message: `Hello ${user.name}, click to activate: ${activationUrl}`,
    });

    res.status(201).json({
      success: true,
      message: `Check your email: ${user.email}`,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

// ================= ACTIVATE USER =================
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;

      const newUser = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET,
      );

      const { name, email, password, avatar } = newUser;

      let user = await User.findOne({ email });

      if (user) {
        return next(new ErrorHandler("User already exists", 400));
      }

      user = await User.create({
        name,
        email,
        password,
        avatar,
      });

      sendToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

// ================= LOGIN =================
router.post(
  "/login",
  catchAsyncErrors(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorHandler("Please provide all fields", 400));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }

    const isValidPassword = await user.comparePassword(password);

    if (!isValidPassword) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }

    sendToken(user, 200, res);
  }),
);

// ================= GET USER =================
router.get(
  "/getuser",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    res.status(200).json({
      success: true,
      user,
    });
  }),
);

// ================= LOGOUT =================
router.get(
  "/logout",
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.clearCookie("token", clearCookieOptions());
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// ================= UPDATE USER INFO =================
router.put(
  "/update-user-info",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { email, password, phoneNumber, name } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user) return next(new ErrorHandler("User not found", 400));

    const isValid = await user.comparePassword(password);

    if (!isValid) {
      return next(new ErrorHandler("Wrong password", 400));
    }

    user.name = name;
    user.email = email;
    user.phoneNumber = phoneNumber;

    await user.save();

    res.status(200).json({ success: true, user });
  }),
);

// ================= UPDATE AVATAR =================
router.put(
  "/update-avatar",
  isAuthenticated,
  upload.single("image"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);

      // delete old image
      if (user.avatar?.public_id) {
        await cloudinary.uploader.destroy(user.avatar.public_id);
      }

      const result = await uploadSingle(req.file, "users");

      user.avatar = {
        url: result.secure_url,
        public_id: result.public_id,
      };

      await user.save();

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler("Avatar update failed", 500));
    }
  }),
);

// ================= DELETE USER =================
router.delete(
  "/delete-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorHandler("User not found", 400));
    }

    // delete image from cloudinary
    if (user.avatar?.public_id) {
      await cloudinary.uploader.destroy(user.avatar.public_id);
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "User deleted",
    });
  }),
);
router.get(
  "/admin-all-users",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const users = await User.find({}).sort({
        createdAt: -1,
      });

      res.status(201).json({
        success: true,
        users,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);


router.put(
  "/update-user-address",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);

      if (!user) {
        return next(new ErrorHandler("User not found", 404));
      }

      // `_id` is an ObjectId and `req.body._id` arrives as a string, so the
      // original `===` comparison was never true: editing an existing address
      // fell through to push() and silently created a duplicate.
      const existsAddress = req.body._id
        ? user.addresses.find(
            (address) => String(address._id) === String(req.body._id),
          )
        : undefined;

      // Only block a duplicate address type when adding a new address —
      // re-saving an existing one legitimately keeps its own type.
      const sameAddressType = user.addresses.find(
        (address) =>
          address.addressType === req.body.addressType &&
          String(address._id) !== String(req.body._id),
      );

      if (!existsAddress && sameAddressType) {
        return next(
          new ErrorHandler(
            `A ${req.body.addressType} address already exists`,
            409,
          ),
        );
      }

      if (existsAddress) {
        // Never let the client overwrite the subdocument's own id.
        const { _id, ...updatable } = req.body;
        Object.assign(existsAddress, updatable);
      } else {
        user.addresses.push(req.body);
      }

      await user.save();

      res.status(200).json({
        success: true,
        message: existsAddress ? "Address updated" : "Address added",
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  }),
);

router.put(
  "/update-user-password",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { OldPassword, NewPassword, ConfirmPassword } = req.body;

      if (!OldPassword || !NewPassword || !ConfirmPassword) {
        return next(new ErrorHandler("Please fill in all password fields", 400));
      }

      // `password` is select:false on the schema, so it must be requested
      // explicitly or comparePassword has nothing to compare against.
      const user = await User.findById(req.user._id).select("+password");

      if (!user) {
        return next(new ErrorHandler("User not found", 404));
      }

      // The missing `await` here meant this was always a truthy Promise, so
      // any old password was accepted. That was an account-takeover hole.
      const OldPasswordValid = await user.comparePassword(OldPassword);
      if (!OldPasswordValid) {
        return next(new ErrorHandler("Your current password is incorrect", 400));
      }

      if (NewPassword !== ConfirmPassword) {
        return next(new ErrorHandler("The new passwords do not match", 400));
      }

      if (String(NewPassword).length < 6) {
        return next(
          new ErrorHandler("Password must be at least 6 characters", 400),
        );
      }

      user.password = NewPassword;
      await user.save();
      res.status(200).json({
        success: true,
        message: "Password Updated SuccessFully",
      });
    } catch (error) {
      return next(new ErrorHandler("Somthing went Wrong", 400));
    }
  }),
);

router.delete(
  "/delete-user-address/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user) {
        return next(new ErrorHandler("User not Found", 400));
      }
      const addressId = req.params.id;

      user.addresses = user.addresses.filter((address) => {
        return address._id.toString() !== addressId;
      });

      await user.save();
      res.status(200).json({
        success: true,
        message: "User Address Deleted Successfully",
      });
    } catch (error) {
      next(new ErrorHandler("Somthing Went Wrong", 500));
    }
  }),
);
module.exports = router;
