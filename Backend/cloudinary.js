const cloudinary = require("cloudinary").v2;
const multer = require("multer");

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

// Multer memory storage.
//
// The limits are not arbitrary: this API runs as a Vercel serverless function,
// and the platform rejects any request body over 4.5 MB at the edge. Without a
// limit here multer would buffer an arbitrarily large upload into the
// function's memory before anything checked it. Capping it means an oversized
// file leaves as a MulterError, which the error middleware turns into a plain
// 400 with a readable message, instead of exhausting memory or failing opaquely.
//
// The frontend downscales photos and enforces the same budget across the whole
// selection before it ever sends (see
// Frontend/src/components/Shop/useImagePicker.js); this is the server-side floor
// for anything that bypasses the form.
const MAX_UPLOAD_BYTES = Math.floor(4.25 * 1024 * 1024);
const MAX_FILES = 8;

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: MAX_FILES },
});

// Helper function to upload single file
const uploadSingle = (file, folder = "ecommerce_uploads") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(file.buffer);
  });
};

// Helper function to upload multiple files
const uploadMultiple = (files, folder = "ecommerce_uploads") => {
  return Promise.all(files.map(file => uploadSingle(file, folder)));
};

module.exports = { upload, uploadSingle, uploadMultiple, cloudinary };