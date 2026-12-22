import type { ElementType, ReactNode } from "react";

/** Hero headline: heavy grotesk, tight tracking, short lines. One per page. */
export const DISPLAY_CLASS =
  "font-k-display font-extrabold tracking-[-0.035em] leading-[0.98] text-[clamp(2.5rem,5vw,4.4rem)] text-balance";

/** Section titles (H2). */
export const TITLE_CLASS =
  "font-k-display font-bold tracking-[-0.03em] leading-[1.04] text-[clamp(2rem,4.2vw,3.4rem)] text-balance";

/** Titles inside tiles and cards (H3). */
export const TILE_TITLE_CLASS =
  "font-k-display text-[1.35rem] font-bold leading-[1.15] tracking-[-0.025em] text-balance";

/** Body lead under a title. */
export const LEAD_CLASS = "text-lg leading-[1.6] text-k-ink-body max-w-[56ch] text-pretty";

/**
 * The one serif italic word of a title (DESIGN.md → Accent word). At most one per section and
 * never in body text. `onDark` uses the bright accent, for titles on the ink stage or bands.
 */
export function Accent({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) {
  return (
    <span
      className={`font-k-accent pr-[0.04em] font-normal italic tracking-[-0.01em] ${
        onDark ? "text-k-accent" : "text-k-accent-text"
      }`}
    >
      {children}
    </span>
  );
}

/**
 * Small uppercase mono line for specs and data (`7 DÍAS GRATIS · 70 CRÉDITOS`). Only for data,
 * measurements and specs: never as a label above a heading.
 */
export function MonoMeta({
  children,
  as: Tag = "p",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`font-k-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.06em] text-k-ink-muted ${className}`}>
      {children}
    </Tag>
  );
}
