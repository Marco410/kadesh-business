import type { ReactNode } from "react";

type MediaStageProps = {
  children: ReactNode;
  /** `default` leaves room around a device for floating data chips; `flush` for full-bleed media. */
  padding?: "default" | "flush";
  className?: string;
};

/**
 * The product on stage (DESIGN.md → MediaStage): a big rounded dark stage with a soft glow of the
 * product accent from the top right. Holds a `DeviceFrame` and up to three `DataChip`s.
 */
export default function MediaStage({ children, padding = "default", className = "" }: MediaStageProps) {
  return (
    <div
      className={`relative isolate overflow-hidden rounded-k-stage bg-k-stage ${
        padding === "default" ? "px-5 pb-18 pt-18 sm:px-10 sm:pb-22 sm:pt-20" : ""
      } ${className}`}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_70%_at_80%_0%,color-mix(in_srgb,var(--k-accent)_34%,transparent),transparent_60%)]"
      />
      {children}
    </div>
  );
}
