import type { ReactNode } from "react";

type BigStatProps = {
  value: ReactNode;
  /** Small unit before the number (`MXN`), in the accent. */
  unit?: string;
  label?: ReactNode;
  /** `xl` for the one hero number of a band ($1.60); `lg` inside tiles. */
  size?: "lg" | "xl";
  /**
   * `onDark`: on a surface that is dark in both themes (the cost band): white number, bright
   * accent unit. `onInk`: on an ink tile, which flips with the theme.
   */
  tone?: "default" | "onDark" | "onInk";
  className?: string;
};

const VALUE_SIZE = {
  lg: "text-[clamp(4rem,9vw,6.5rem)]",
  xl: "text-[clamp(5rem,14vw,10rem)]",
} as const;

const VALUE_TONE = { default: "text-k-ink", onDark: "text-white", onInk: "text-k-on-ink" } as const;
const UNIT_TONE = { default: "text-k-accent-text", onDark: "text-k-accent", onInk: "opacity-60" } as const;

/**
 * A big numeral for one real figure (DESIGN.md → BigStat). One per block: a row of big numbers
 * with small labels is the hero-metric template, which the brand avoids.
 */
export default function BigStat({ value, unit, label, size = "lg", tone = "default", className = "" }: BigStatProps) {
  return (
    <div className={className}>
      <p
        className={`font-k-display font-extrabold leading-[0.86] tracking-[-0.055em] tabular-nums ${VALUE_SIZE[size]} ${VALUE_TONE[tone]}`}
      >
        {unit ? (
          <small
            className={`mr-1 align-top text-[0.32em] tracking-[-0.02em] ${UNIT_TONE[tone]}`}
          >
            {unit}
          </small>
        ) : null}
        {value}
      </p>
      {label ? <div className="mt-3">{label}</div> : null}
    </div>
  );
}
