/**
 * Browser-side image downscaling for the dashboard upload forms.
 *
 * Why this exists: the API runs as a Vercel serverless function, and the
 * platform rejects any request body over 4.5 MB before Express ever sees it.
 * A phone camera routinely produces 4-6 MB JPEGs, so a seller photographing
 * their own stock would hit that ceiling on a single picture — and the honest
 * message we could show them, "your photo is too large", puts the work of
 * fixing it on the person least equipped to do it.
 *
 * Shrinking in the browser removes the problem instead of reporting it. A
 * 4000x3000 phone photo carries far more detail than a product card or a
 * lightbox ever shows, so the pixels being discarded were never going to be
 * seen. The longest edge kept, 1600px, still resolves the scuffs and wear that
 * a condition grade is supposed to be checkable against.
 *
 * No dependency is needed: `createImageBitmap` and `<canvas>.toBlob` are in
 * every browser this app supports. Everything here degrades to "return the
 * original file" rather than throwing, because failing to compress must never
 * cost the seller their selection.
 */

/** Longest edge, in pixels, that a product image is kept at. */
const MAX_DIMENSION = 1600;

/** JPEG/WEBP quality. High enough that scuffs and wear stay legible. */
const QUALITY = 0.82;

/**
 * Animated GIFs lose their animation when drawn to a canvas, so they are not
 * touched.
 */
const COMPRESSIBLE = ["image/jpeg", "image/png", "image/webp"];

/** Files below this are left alone — re-encoding them tends to add bytes. */
const LEAVE_ALONE_BELOW = 400 * 1024;

const canCompress = (file) =>
  typeof document !== "undefined" &&
  typeof createImageBitmap === "function" &&
  COMPRESSIBLE.includes(file?.type) &&
  file.size > LEAVE_ALONE_BELOW;

/** Target size, preserving aspect ratio, never scaling up. */
const fit = (width, height) => {
  const longest = Math.max(width, height);
  if (longest <= MAX_DIMENSION) return { width, height };
  const scale = MAX_DIMENSION / longest;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
};

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => {
    if (typeof canvas.toBlob !== "function") {
      resolve(null);
      return;
    }
    canvas.toBlob(resolve, type, quality);
  });

/**
 * Returns a smaller `File` for `file`, or the original when shrinking it is
 * not possible or not worth it. Never rejects.
 *
 * PNGs become WEBP: a photographic PNG re-encoded as PNG stays enormous, and
 * every browser that can read this page can display WEBP. A PNG small enough
 * to be a logo or a screenshot is already under the leave-alone threshold.
 */
export const compressImage = async (file) => {
  if (!canCompress(file)) return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  try {
    const { width, height } = fit(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, width, height);

    const type = file.type === "image/png" ? "image/webp" : file.type;
    const blob = await toBlob(canvas, type, QUALITY);

    // Only keep the result if it genuinely saved something worth having.
    if (!blob || blob.size >= file.size * 0.95) return file;

    const extension = type === "image/webp" ? "webp" : type.split("/")[1];
    const name = file.name.replace(/\.[^.]+$/, "") || "image";

    return new File([blob], `${name}.${extension}`, {
      type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    bitmap.close?.();
  }
};

/** Compresses a batch, keeping order. One failure never fails the batch. */
export const compressImages = (files) =>
  Promise.all(
    Array.from(files || []).map((file) =>
      compressImage(file).catch(() => file),
    ),
  );
