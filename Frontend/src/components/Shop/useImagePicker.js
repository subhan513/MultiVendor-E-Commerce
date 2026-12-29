/**
 * Multi-image state for the dashboard create forms.
 *
 * Validates type and size up front (the API silently rejects oversized
 * uploads, which reads as "nothing happened"), keeps object URLs for the
 * previews and revokes them when the selection changes.
 */
import { useCallback, useEffect, useMemo, useState } from "react";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const prettySize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const useImagePicker = (maxFiles = 8) => {
  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState("");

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

  const addFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList || []);
      if (incoming.length === 0) return;

      const accepted = [];
      const problems = [];

      incoming.forEach((file) => {
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          problems.push(`${file.name} is not a JPG, PNG, WEBP or GIF image.`);
          return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          problems.push(
            `${file.name} is ${prettySize(file.size)} — the limit is 5 MB.`,
          );
          return;
        }
        accepted.push(file);
      });

      setImages((prev) => {
        const room = Math.max(0, maxFiles - prev.length);
        if (accepted.length > room) {
          problems.push(`You can upload up to ${maxFiles} images.`);
        }
        return [...prev, ...accepted.slice(0, room)];
      });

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
  };
};
