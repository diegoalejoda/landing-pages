import { CSSProperties } from "react";

/**
 * To use the exact PNG/SVG logo instead of the vector mark below:
 *   1. Drop the file in `public/argon-mark.png` (transparent background recommended).
 *   2. Set USE_IMAGE_LOGO = true.
 * Everything (navbar, footer, hero core, chat button, chat header) updates automatically.
 */
const USE_IMAGE_LOGO = false;
const IMAGE_SRC = "/argon-mark.png";

export function Mark({
  size = 28,
  className = "",
  style,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  if (USE_IMAGE_LOGO) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={IMAGE_SRC}
        width={size}
        height={size}
        alt="ARGON"
        className={className}
        style={{ objectFit: "contain", ...style }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="15 14 70 70"
      fill="none"
      className={className}
      style={{ filter: "drop-shadow(0 0 5px rgba(255,45,45,0.5))", ...style }}
      role="img"
      aria-label="ARGON"
    >
      {/* angular A — hollow chevron */}
      <path d="M50 20 L70 64 L62 64 L50 40 L38 64 L30 64 Z" fill="#FF2D2D" />
      {/* solid diamond below */}
      <path d="M50 60 L56 69 L50 78 L44 69 Z" fill="#FF2D2D" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-display font-medium tracking-[0.04em] leading-none ${className}`}
    >
      <span className="text-argon">ARGON</span>
      <span className="text-argon">.</span>
      <span className="text-ink">automate</span>
    </span>
  );
}

export function Lockup({
  markSize = 92,
  className = "",
}: {
  markSize?: number;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <Mark size={markSize} />
      <div className="mt-5">
        <Wordmark className="text-3xl sm:text-4xl" />
      </div>
      <p className="eyebrow mt-3 text-[0.62rem]">
        Custom Software<span className="dot">.</span> Business Automated
        <span className="dot">.</span>
      </p>
    </div>
  );
}
