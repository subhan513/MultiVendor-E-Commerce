import React from "react";
import { cx } from "../ui";
import { ACCEPTED_IMAGE_TYPES } from "./useImagePicker";

/**
 * Upload tile + preview grid with per-image remove buttons.
 *
 * `preparing` is true while the picker is downscaling what was just selected.
 * Resizing a few camera photos takes a visible moment, and without a signal the
 * tile looks like it ignored the click — so the tile reports the work and stops
 * accepting a second batch until it is done.
 */
export const ImageDropzone = ({
  inputId,
  previews,
  onAdd,
  onRemove,
  error,
  icon,
  label = "Add images",
  preparing = false,
}) => (
  <div>
    <div className="flex flex-wrap gap-3">
      <input
        type="file"
        id={inputId}
        className="sr-only"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        multiple
        disabled={preparing}
        onChange={(event) => {
          onAdd(event.target.files);
          // Allow re-selecting the same file after a removal.
          event.target.value = "";
        }}
      />
      <label
        htmlFor={inputId}
        aria-disabled={preparing || undefined}
        className={cx(
          "w-[108px] h-[108px] rounded-xl border-2 border-dashed",
          "flex flex-col items-center justify-center gap-1 transition",
          preparing ? "cursor-wait border-brand-300 bg-brand-50 text-brand-600" : "cursor-pointer",
          !preparing && error
            ? "border-accent-400 text-accent-600 hover:bg-accent-600/5"
            : null,
          !preparing && !error
            ? "border-ink-300 text-ink-400 hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50"
            : null,
        )}
      >
        {preparing ? (
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            aria-hidden="true"
            className="animate-spin"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="42 14"
            />
          </svg>
        ) : (
          icon
        )}
        <span className="text-[11px] font-medium">
          {preparing ? "Resizing…" : label}
        </span>
      </label>

      {previews.map((preview, index) => (
        <div
          key={`${preview.name}-${index}`}
          className="relative w-[108px] h-[108px] rounded-xl overflow-hidden border border-ink-200 group"
        >
          <img
            src={preview.url}
            alt={`Upload preview ${index + 1}`}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Remove ${preview.name}`}
            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-ink-900/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
          {index === 0 && (
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-white/90 text-[10px] font-semibold text-ink-700">
              Cover
            </span>
          )}
        </div>
      ))}
    </div>

    <p aria-live="polite" className="sr-only">
      {preparing ? "Resizing images for upload" : ""}
    </p>

    {error && (
      <p role="alert" className="mt-2 text-xs font-medium text-accent-600">
        {error}
      </p>
    )}
  </div>
);

export default ImageDropzone;
