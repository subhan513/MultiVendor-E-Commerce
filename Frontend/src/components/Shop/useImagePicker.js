/**
 * Multi-image state for the dashboard create forms.
 *
 * Keeps object URLs for the previews, revokes them when the selection changes,
 * and makes the seller's photos fit the request before they are sent.
 *
 * The size handling exists because of where this runs. The API is a Vercel
 * serverless function, and the platform rejects any request body over 4.5 MB
 * at the edge — before Express, before multer, before our error handler. The
 * seller sees a bare platform error with no field attached to it, which reads
 * as the form being broken.
 *
 * Two things follow from that:
 *
 * 1. Incoming photos are **downscaled in the browser** before anything else
 *    (see `./compressImage`). A phone camera routinely produces 4-6 MB JPEGs,
 *    so a seller photographing their own stock would otherwise hit the ceiling
 *    on a single picture. Shrinking removes the problem; the detail discarded
 *    was far beyond what a product card or lightbox displays.
 * 2. The remaining budget is checked across the **whole upload**, not per file.
 *    A per-file cap alone let eight large photos through the form and into a
 *    request many times the limit.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { compressImages } from "./compressImage";

/**
 * Vercel's hard request-body ceiling. Not ours to raise.
 * @see https://vercel.com/docs/functions/runtimes#request-body-size
 */
const PLATFORM_BODY_LIMIT = 4.5 * 1024 * 1024;

/** Headroom for the form's text fields and multipart boundaries. */
const FIELD_OVERHEAD = 256 * 1024;

/** Everything selected must fit in one request together. */
export const MAX_UPLOAD_BYTES = PLATFORM_BODY_LIMIT - FIELD_OVERHEAD;

export const MAX_IMAGE_BYTES = MAX_UPLOAD_BYTES;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const prettySize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const totalBytes = (files) =>
  files.reduce((sum, file) => sum + (Number(file?.size) || 0), 0);

/** The limit as the forms state it, so copy and enforcement cannot drift. */
export const AVATAR_LIMIT_LABEL = prettySize(MAX_UPLOAD_BYTES);

/**
 * Copy for the form. It leads with the downscaling because that is what the
 * seller will actually experience; the ceiling is the fallback, not the rule.
 */
export const UPLOAD_LIMIT_HINT =
  "JPG, PNG, WEBP or GIF. Large photos are resized in your browser before " +
  "upload, so camera shots are fine — the first image is used as the thumbnail.";

export const useImagePicker = (maxFiles = 8) => {
  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState("");
  const [preparing, setPreparing] = useState(false);

  /**
   * Downscaling is asynchronous, so by the time it finishes the `images` value
   * captured in the callback may be stale (the seller can drop a second batch
   * while the first is still being resized). The ref is the current selection
   * at the moment the budget is applied.
   */
  const imagesRef = useRef(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const previews = useMemo(
    () =>
      images.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [images],
  );

  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)),
    [previews],
  );

  /**
   * Every message is built before state is touched. The original pushed some
   * of its messages from inside the `setImages` updater, which React runs
   * after the event handler has already called `setImageError` — so the
   * "too many images" warning was computed into an array nobody read, and the
   * seller got silence instead of a reason.
   */
  const addFiles = useCallback(
    async (fileList) => {
      const incoming = Array.from(fileList || []);
      if (incoming.length === 0) return;

      const problems = [];
      const usable = incoming.filter((file) => {
        if (ACCEPTED_IMAGE_TYPES.includes(file.type)) return true;
        problems.push(`${file.name} is not a JPG, PNG, WEBP or GIF image.`);
        return false;
      });

      if (usable.length === 0) {
        setImageError(problems.join(" "));
        return;
      }

      setPreparing(true);
      let prepared;
      try {
        prepared = await compressImages(usable);
      } finally {
        setPreparing(false);
      }

      const accepted = prepared.filter((file) => {
        if (file.size <= MAX_UPLOAD_BYTES) return true;
        problems.push(
          `${file.name} is still ${prettySize(file.size)} after resizing, over ` +
            `the ${prettySize(MAX_UPLOAD_BYTES)} an upload can hold.`,
        );
        return false;
      });

      const current = imagesRef.current;
      const room = Math.max(0, maxFiles - current.length);
      if (accepted.length > room) {
        problems.push(`You can upload up to ${maxFiles} images.`);
      }

      // Admit files one at a time while the whole selection still fits in a
      // single request, so the seller keeps the images they chose first
      // instead of having the batch rejected wholesale.
      const added = [];
      let used = totalBytes(current);
      let overBudget = 0;

      accepted.slice(0, room).forEach((file) => {
        const size = Number(file?.size) || 0;
        if (used + size > MAX_UPLOAD_BYTES) {
          overBudget += 1;
          return;
        }
        used += size;
        added.push(file);
      });

      if (overBudget > 0) {
        problems.push(
          `${overBudget} image${overBudget === 1 ? "" : "s"} did not fit — ` +
            `all the images together must stay under ${prettySize(
              MAX_UPLOAD_BYTES,
            )}. Remove one and try again.`,
        );
      }

      if (added.length > 0) setImages((prev) => [...prev, ...added]);
      setImageError(problems.join(" "));
    },
    [maxFiles],
  );

  const removeImage = useCallback((index) => {
    setImages((prev) => prev.filter((_, position) => position !== index));
    setImageError("");
  }, []);

  const clearImages = useCallback(() => {
    setImages([]);
    setImageError("");
  }, []);

  return {
    images,
    previews,
    addFiles,
    removeImage,
    clearImages,
    imageError,
    setImageError,
    /** True while incoming photos are being resized. */
    preparing,
  };
};
