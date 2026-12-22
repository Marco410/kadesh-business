import type { ElementType, ReactNode } from "react";

/**
 * Bento layout (DESIGN.md → Bento): six columns from `md`, tiles of different sizes and tones.
 * Give each tile its span with `className` (`md:col-span-4 md:row-span-2`). Never a row of
 * same-size icon cards.
 */
export function BentoGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`grid gap-3 md:auto-rows-[minmax(140px,auto)] md:grid-cols-6 ${className}`}>{children}</div>;
}

export type BentoTone = "surface" | "canvas" | "ink" | "tile" | "accent";

const TONE: Record<BentoTone, string> = {
  surface: "border border-k-line bg-k-surface text-k-ink shadow-k-soft",
  /** On a `surface` section band, where a white tile would disappear. */
  canvas: "border border-k-line bg-k-canvas text-k-ink",
  ink: "bg-k-ink text-k-on-ink",
  tile: "bg-k-tile text-k-ink",
  accent: "bg-k-accent text-[#141414]",
};

export function BentoTile({
  id,
  children,
  tone = "surface",
  padded = true,
  as: Tag = "article",
  className = "",
}: {
  id?: string;
  children: ReactNode;
  tone?: BentoTone;
  /** Off when the tile holds a screenshot that bleeds to the edge. */
  padded?: boolean;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag id={id} className={`relative overflow-hidden rounded-k-card ${TONE[tone]} ${padded ? "p-6" : ""} ${className}`}>
      {children}
    </Tag>
  );
}
