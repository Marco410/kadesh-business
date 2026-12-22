/**
 * Brand v2 + color layer for Operaciones → Kadesh Pet: Resumen, Animales, Veterinarias,
 * Servicios, Eventos and Espacios de rescate (2026-12-22). Tones carry meaning (one source for
 * pills, dots and chart bars) and a few class strings the lists share.
 * See README → «Rediseño v2: Kadesh Pet — Resumen, Animales, Veterinarias, Servicios, Eventos y Rescate».
 */
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";

// ─── Tones by meaning ────────────────────────────────────────────────────────────────────────

/**
 * Animal status (last log of its bitácora) → tint. Open cases first: lost red, found green,
 * abandoned amber, rescued blue, in adoption violet; outcomes: adopted teal, back with its family
 * gray (resolved), registered without a case gray. Unknown → gray.
 */
export const ANIMAL_STATUS_TONE: Record<string, AppTone> = {
  lost: "red",
  found: "green",
  abandoned: "amber",
  rescued: "blue",
  in_adoption: "violet",
  adopted: "teal",
  in_family: "gray",
  register: "gray",
};

export function animalStatusTone(status: string | null | undefined): AppTone {
  return (status && ANIMAL_STATUS_TONE[status]) || "gray";
}

/** Claim status of a vet listing → tint: pending review amber, verified green, rejected red, unclaimed gray. */
export const PLACE_CLAIM_TONE: Record<string, AppTone> = {
  pending: "amber",
  verified: "green",
  rejected: "red",
  unclaimed: "gray",
};

export function placeClaimTone(status: string | null | undefined): AppTone {
  return (status && PLACE_CLAIM_TONE[status]) || "gray";
}

/** Requested service → tint: pending amber, approved green, rejected red. */
export const SERVICE_STATUS_TONE: Record<string, AppTone> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
};

/** Community event review status → tint: pending amber, published green, rejected red, cancelled gray. */
export const EVENT_STATUS_TONE: Record<string, AppTone> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
  cancelled: "gray",
};

/**
 * When an event happens, from the dates the row already brings: upcoming blue, under way (first
 * date started, last one not over) green, over gray. Only colors the dot of the date line.
 */
export function eventTimingTone(row: {
  firstStartsAt?: string | null;
  lastEndsAt?: string | null;
  nextStartsAt?: string | null;
}): AppTone {
  const now = Date.now();
  const time = (value: string | null | undefined) => (value ? new Date(value).getTime() : Number.NaN);
  const first = time(row.firstStartsAt);
  const last = time(row.lastEndsAt);
  if (Number.isFinite(last) && last < now) return "gray";
  if (Number.isFinite(first) && first <= now && (!Number.isFinite(last) || last >= now)) return "green";
  if (row.nextStartsAt || Number.isFinite(first)) return "blue";
  return "gray";
}

/** Rescue space status → tint: pending amber, verified green, rejected red, suspended gray. Ally: violet. */
export const RESCUE_STATUS_TONE: Record<string, AppTone> = {
  pending: "amber",
  verified: "green",
  rejected: "red",
  suspended: "gray",
};
export const RESCUE_ALLY_TONE: AppTone = "violet";

export function toneOf(map: Record<string, AppTone>, key: string | null | undefined): AppTone {
  return (key && map[key]) || "gray";
}

/** Tint background only (regular chart bars; the peak uses `TONE_FILL_CLASS`). */
export const TONE_BG_CLASS: Record<AppTone, string> = {
  blue: "bg-tint-blue",
  green: "bg-tint-green",
  amber: "bg-tint-amber",
  red: "bg-tint-red",
  gray: "bg-tint-gray",
  violet: "bg-tint-violet",
  teal: "bg-tint-teal",
  orange: "bg-tint-orange",
};

/**
 * Regular (non-peak) chart bars: the light tint, and in dark mode the tone's foreground at 35 %
 * because the dark tints are too close to the card surface to read as bars.
 */
export const TONE_BAR_CLASS: Record<AppTone, string> = {
  blue: "bg-tint-blue dark:bg-tint-blue-fg/35",
  green: "bg-tint-green dark:bg-tint-green-fg/35",
  amber: "bg-tint-amber dark:bg-tint-amber-fg/35",
  red: "bg-tint-red dark:bg-tint-red-fg/35",
  gray: "bg-tint-gray dark:bg-tint-gray-fg/35",
  violet: "bg-tint-violet dark:bg-tint-violet-fg/35",
  teal: "bg-tint-teal dark:bg-tint-teal-fg/35",
  orange: "bg-tint-orange dark:bg-tint-orange-fg/35",
};

/** Dot class for a filter chip (`AdminFilterChips` → `dot`). */
export function toneDot(tone: AppTone): string {
  return TONE_FILL_CLASS[tone];
}

/** Tinted pill classes (pass as `AdminStatusBadge className`). */
export function petPill(tone: AppTone): string {
  return TONE_TILE_CLASS[tone];
}

// ─── Shared class strings ────────────────────────────────────────────────────────────────────

/** Photo / cover / logo frame: 14px radius with a hairline. Add the size. */
export const THUMB_CLASS =
  "shrink-0 overflow-hidden rounded-[14px] border border-dash-line bg-dash-surface-2 object-cover";

/** Empty thumbnail: tinted tile with an icon. Add the size and the tone tile class. */
export const THUMB_EMPTY_CLASS = "grid shrink-0 place-items-center rounded-[14px]";

/** Row / card name in Inter Tight. */
export const NAME_CLASS = "font-k-display font-semibold tracking-[-0.01em] text-dash-ink";

/** Mono meta line (dates, phones, counts). */
export const MONO_META_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";

/** List inside one surface, rows split by hairlines. */
export const LIST_CLASS = "divide-y divide-dash-line overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface";

const ICON_BUTTON_BASE = cn(
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface text-dash-soft transition-colors hover:border-dash-ink hover:text-dash-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-dash-line-strong disabled:hover:text-dash-soft",
  FOCUS_RING_CLASS,
);

/** Round icon button (row actions): 44px on phones, 40px from sm. Neutral hover, ink focus ring. */
export const ICON_BUTTON_CLASS = cn(ICON_BUTTON_BASE, "size-11 sm:size-10");

/** Compact icon button for dense desktop tables (hidden on phones). */
export const ICON_BUTTON_SM_CLASS = cn(ICON_BUTTON_BASE, "size-9");

/** Quiet text link in ink (replaces the orange links). */
export const INK_LINK_CLASS = cn(
  "rounded-sm font-semibold text-dash-ink underline underline-offset-2 decoration-dash-line-strong hover:decoration-dash-ink",
  FOCUS_RING_CLASS,
);

/** Counter chip next to an icon (views, favorites, comments). */
export const STAT_INLINE_CLASS = "inline-flex items-center gap-1 font-k-mono text-[0.72rem] tabular-nums text-dash-muted";

/** Hint strip inside a modal (info gray, warning amber, danger red). */
export function hintClass(tone: "info" | "warning" | "danger"): string {
  return cn(
    "flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-sm",
    tone === "info" && "bg-dash-surface-2 text-dash-soft",
    tone === "warning" && TONE_TILE_CLASS.amber,
    tone === "danger" && TONE_TILE_CLASS.red,
  );
}

/** Boxed label → value block inside a modal (surface-2 with mono labels). */
export const DATA_BOX_CLASS = "rounded-[14px] border border-dash-line bg-dash-surface-2 p-4";
