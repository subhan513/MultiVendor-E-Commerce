const Message = require("../model/messages");
const ErrorHandler = require("../utils/ErrorHandler");

const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const express = require("express");
const { upload, uploadMultiple } = require("../cloudinary");
const router = express.Router();

// create new message
router.post(
  "/create-new-message",
  upload.array("images"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const messageData = { ...req.body };

      // Multer is configured with memoryStorage, so uploaded files expose a
      // `buffer` and have no `path`. Reading `file.path` yielded undefined and
      // silently dropped every attached image — they must be streamed to
      // Cloudinary explicitly.
      if (Array.isArray(req.files) && req.files.length > 0) {
        const results = await uploadMultiple(req.files, "messages");
        messageData.images = results.map((result) => ({
          url: result.secure_url,
          public_id: result.public_id,
        }));
      }

      if (!messageData.conversationId) {
        return next(new ErrorHandler("conversationId is required", 400));
      }

      // Message.create already persists; the extra save() was a redundant
      // second write.
      const message = await Message.create({
        conversationId: messageData.conversationId,
        text: messageData.text,
        sender: messageData.sender,
        images: messageData.images,
      });

      res.status(201).json({
        success: true,
        message,
      });
    } catch (error) {
      // This previously read `error.reponse.message` — a misspelling of a
      // property that does not exist on a server-side error anyway, so the
      // catch itself threw.
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

router.get(
  "/get-all-messages/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const messages = await Message.find({
        conversationId: req.params.id,
      }).sort({ createdAt: 1 });

      res.status(200).json({
        success: true,
        messages,
      });
    } catch (error) {
      // An empty catch here left the request hanging with no response.
      return next(new ErrorHandler(error.message, 500));
    }
  }),
);

module.exports = router;
