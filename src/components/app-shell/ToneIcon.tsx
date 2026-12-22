import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS, type AppTone } from "./tones";

/**
 * Tinted icon tile of the color layer (brand v2, 2026-12-21).
 * - `page`: 40px on phones, 48px from sm, next to the page title (section tone = sidebar tone).
 * - `stat`: 26px, next to a KPI's mono label.
 * - `card`: 22px, before a card's mono title.
 */
const SIZES = {
  page: { box: "size-10 rounded-[13px] sm:size-12 sm:rounded-[15px]", icon: 22 },
  stat: { box: "size-[26px] rounded-lg", icon: 14 },
  card: { box: "size-[22px] rounded-[7px]", icon: 13 },
} as const;

export function ToneIcon({
  icon,
  tone,
  size = "stat",
  className,
}: {
  icon: IconSvgElement;
  tone: AppTone;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { box, icon: iconSize } = SIZES[size];
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center", box, TONE_TILE_CLASS[tone], className)}
    >
      <HugeiconsIcon icon={icon} size={iconSize} strokeWidth={1.8} />
    </span>
  );
}
