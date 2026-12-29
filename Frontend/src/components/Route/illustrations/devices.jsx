/**
 * Device illustrations, drawn in code.
 *
 * Every picture on this storefront has to be drawn rather than fetched. A
 * hotlinked CDN image 404s the moment someone else's bucket changes, and a
 * manufacturer's press photo is not ours to publish — least of all on a
 * marketplace whose entire argument is that listings show the real thing. So
 * the decorative artwork is SVG: nothing to load, nothing to break, and it
 * inherits the page's own colours.
 *
 * The set is deliberately uniform so it reads as one hand: a single 1.6 stroke
 * weight, the same corner radii, and colour taken from `currentColor` plus two
 * accent props, so each device can sit on any background the page gives it.
 *
 * These are ornament, not information — every export here is `aria-hidden`.
 * Anything a shopper needs to know is in the text beside them.
 */
import React from "react";

/* Shared geometry, so the devices look like a matched set. */
const STROKE = 1.6;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: STROKE,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

/**
 * A phone, screen-forward. `accent` fills the screen so the composition has a
 * focal point; the body stays line art.
 */
export const PhoneArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 120 220" className={className} aria-hidden="true">
    <rect x="4" y="4" width="112" height="212" rx="20" {...line} />
    <rect x="12" y="14" width="96" height="192" rx="13" fill={accent} />
    <rect x="44" y="9" width="32" height="6" rx="3" {...line} />
    <path d="M26 46h44M26 60h68M26 74h56" {...line} opacity="0.5" />
    <rect x="26" y="96" width="68" height="46" rx="8" {...line} opacity="0.65" />
    <path d="M26 118h68" {...line} opacity="0.35" />
    <circle cx="60" cy="186" r="9" {...line} opacity="0.7" />
    <path d="M116 64v26M116 104v18" {...line} />
  </svg>
);

/** An open laptop, three-quarter on. */
export const LaptopArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
    <rect x="34" y="10" width="172" height="112" rx="10" {...line} />
    <rect x="44" y="20" width="152" height="92" rx="5" fill={accent} />
    <path d="M60 44h64M60 60h104M60 76h84" {...line} opacity="0.45" />
    <path
      d="M12 130h216a0 0 0 0 1 0 0 14 14 0 0 1-14 14H26a14 14 0 0 1-14-14Z"
      {...line}
    />
    <path d="M98 130h44" {...line} opacity="0.6" />
  </svg>
);

/** Over-ear headphones. */
export const HeadphonesArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 160 150" className={className} aria-hidden="true">
    <path d="M22 96V78a58 58 0 0 1 116 0v18" {...line} />
    <rect x="6" y="90" width="34" height="52" rx="14" {...line} />
    <rect x="13" y="98" width="20" height="36" rx="9" fill={accent} />
    <rect x="120" y="90" width="34" height="52" rx="14" {...line} />
    <rect x="127" y="98" width="20" height="36" rx="9" fill={accent} />
  </svg>
);

/** A games controller. */
export const ControllerArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 220 140" className={className} aria-hidden="true">
    <path
      d="M70 34h80c26 0 44 22 52 58 5 23-6 36-22 36-13 0-21-9-30-20H90c-9 11-17 20-30 20-16 0-27-13-22-36C46 56 44 34 70 34Z"
      {...line}
    />
    <circle cx="156" cy="74" r="8" fill={accent} />
    <circle cx="178" cy="94" r="8" fill={accent} />
    <path d="M56 74h28M70 60v28" {...line} />
  </svg>
);

/** A smartwatch. */
export const WatchArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 110 170" className={className} aria-hidden="true">
    <rect x="22" y="40" width="66" height="90" rx="18" {...line} />
    <rect x="31" y="49" width="48" height="72" rx="12" fill={accent} />
    <path d="M36 14h38l-4 26H40ZM40 130h30l4 26H36Z" {...line} />
    <path d="M88 72v18" {...line} />
    <path d="M44 86h22M44 100h14" {...line} opacity="0.5" />
  </svg>
);

/** A compact camera. */
export const CameraArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 200 150" className={className} aria-hidden="true">
    <path
      d="M16 44h34l14-18h52l14 18h34a12 12 0 0 1 12 12v62a12 12 0 0 1-12 12H16A12 12 0 0 1 4 118V56a12 12 0 0 1 12-12Z"
      {...line}
    />
    <circle cx="100" cy="86" r="30" {...line} />
    <circle cx="100" cy="86" r="18" fill={accent} />
    <circle cx="156" cy="62" r="5" {...line} />
  </svg>
);

/** A tablet. */
export const TabletArt = ({ className, accent = "rgba(255,255,255,0.10)" }) => (
  <svg viewBox="0 0 150 200" className={className} aria-hidden="true">
    <rect x="4" y="4" width="142" height="192" rx="14" {...line} />
    <rect x="14" y="14" width="122" height="172" rx="8" fill={accent} />
    <path d="M32 46h58M32 64h86M32 82h70" {...line} opacity="0.45" />
    <rect x="32" y="104" width="86" height="54" rx="7" {...line} opacity="0.6" />
  </svg>
);

/**
 * The hero composition: devices overlapping in depth, with the phone forward.
 *
 * Laid out with absolute positioning inside a fixed aspect box so the whole
 * group scales as one image rather than reflowing into a row of icons. It is
 * purely decorative, so the wrapper carries the `aria-hidden` for the lot.
 */
export const DeviceShowcase = ({ className = "" }) => (
  <div
    className={`relative aspect-[5/4] w-full select-none ${className}`}
    aria-hidden="true"
  >
    {/* Soft blooms behind the group, so it sits in light rather than on a flat
        panel. */}
    <div
      className="absolute left-[8%] top-[6%] h-[62%] w-[62%] rounded-full bg-brand-400/25 blur-3xl"
      style={{ filter: "blur(56px)" }}
    />
    <div
      className="absolute bottom-[4%] right-[6%] h-[52%] w-[52%] rounded-full bg-emerald-400/20 blur-3xl"
      style={{ filter: "blur(56px)" }}
    />

    <LaptopArt className="absolute left-0 top-[14%] w-[72%] text-white/45" />
    <HeadphonesArt className="absolute bottom-[2%] left-[4%] w-[30%] text-white/35" />
    <ControllerArt className="absolute bottom-[6%] right-[2%] w-[44%] text-white/40" />
    <WatchArt className="absolute right-[6%] top-[2%] w-[17%] text-white/35" />

    {/* Forward-most, and the only one with a lit screen, so the eye lands
        here first. */}
    <PhoneArt
      className="absolute bottom-[12%] right-[26%] w-[31%] text-white/85 drop-shadow-2xl"
      accent="rgba(255,255,255,0.16)"
    />
  </div>
);

export default DeviceShowcase;
