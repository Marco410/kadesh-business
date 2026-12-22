import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

type DataChipProps = {
  icon: IconSvgElement;
  value: string;
  label: string;
  /** `ink`: black icon circle with the accent glyph, for the lead chip of a stage. */
  iconTone?: "light" | "ink";
  /** Position over the stage (`absolute top-4 left-4 …`). */
  className?: string;
};

/**
 * Floating data chip over a `MediaStage` (DESIGN.md → DataChip): icon circle, value and label.
 * Always light glass, in both themes, so it reads over the dark stage and the screenshot.
 * Max three per stage, and the value must be true of what the screenshot shows.
 */
export default function DataChip({ icon, value, label, iconTone = "light", className = "" }: DataChipProps) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-full bg-white/85 py-2 pl-2 pr-4 text-[#141414] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] backdrop-blur-md ${className}`}
    >
      <span
        aria-hidden
        className={`grid size-9.5 shrink-0 place-items-center rounded-full ${
          iconTone === "ink" ? "bg-[#141414] text-k-accent" : "bg-white text-k-accent-deep"
        }`}
      >
        <HugeiconsIcon icon={icon} size={18} strokeWidth={2} />
      </span>
      <span>
        <b className="block font-k-display text-[1.02rem] font-bold leading-[1.1] tracking-[-0.02em]">{value}</b>
        <span className="block text-[0.78rem] leading-[1.2] text-[#4a4a4a]">{label}</span>
      </span>
    </div>
  );
}
