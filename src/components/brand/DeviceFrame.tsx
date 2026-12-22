import Image from "next/image";

type DeviceFrameProps = {
  /** `laptop` on a dark stage; `browser` on canvas or tiles; `phone` for mobile screens. */
  variant?: "laptop" | "browser" | "phone";
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  priority?: boolean;
  /** For animated WebP: Next's optimizer drops the animation. */
  unoptimized?: boolean;
  className?: string;
};

const FRAME = {
  laptop: {
    outer: "rounded-[14px] bg-[#2a2725] p-2 pb-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]",
    screen: "rounded-lg bg-white",
  },
  browser: {
    outer: "rounded-[18px] border border-k-line bg-k-surface shadow-k-soft",
    screen: "rounded-b-[17px] bg-white",
  },
  phone: {
    outer: "rounded-[2.4rem] bg-[#1a1a1a] p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]",
    screen: "rounded-[1.9rem] bg-white",
  },
} as const;

/**
 * A real product screenshot inside a device (DESIGN.md → DeviceFrame). Only real captures of
 * Kadesh: no stock photos, no invented people, no mock UI drawn in code.
 */
export default function DeviceFrame({
  variant = "laptop",
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  unoptimized = false,
  className = "",
}: DeviceFrameProps) {
  const frame = FRAME[variant];
  return (
    <div className={`relative ${frame.outer} ${className}`}>
      {variant === "browser" ? (
        <div aria-hidden className="flex h-8 items-center gap-1.5 px-3.5">
          <span className="size-2.5 rounded-full bg-k-line" />
          <span className="size-2.5 rounded-full bg-k-line" />
          <span className="size-2.5 rounded-full bg-k-line" />
        </div>
      ) : null}
      <div className={`overflow-hidden ${frame.screen}`}>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          unoptimized={unoptimized}
          className="block h-auto w-full"
        />
      </div>
    </div>
  );
}
