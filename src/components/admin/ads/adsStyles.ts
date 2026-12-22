/**
 * Brand v2 + color layer for Kadesh Pet → Anuncios (2026-12-22): list state (with «Programado»
 * derived from the dates the list already brings), metric class strings and the dots of the filters.
 * The ad card colors (`AD_TONES`, `customTone.ts`) are the ones of the landing and the app: not touched.
 * See README → «Rediseño v2: Kadesh Pet — Avisos, Alertas de zona, Tienda y Anuncios».
 */
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { AD_STATUS_LABELS, mxTodayYmd } from "./constants";

/** Ad status → tint: active green, paused amber (like a paused product in Tienda), draft and ended gray. */
export const AD_STATUS_TONE: Record<string, AppTone> = {
  draft: "gray",
  active: "green",
  paused: "amber",
  ended: "gray",
};

/** Payment → tint: pending amber, paid green, no cost gray. */
export const AD_PAYMENT_TONE: Record<string, AppTone> = {
  pending: "amber",
  paid: "green",
  waived: "gray",
};

/** Dot of a status filter chip. */
export const AD_STATUS_DOT: Record<string, string> = {
  draft: TONE_FILL_CLASS.gray,
  active: TONE_FILL_CLASS.green,
  paused: TONE_FILL_CLASS.amber,
  ended: "bg-dash-line-strong",
};

/**
 * What the list pill says: an active ad whose start date is still ahead is «Programado» (blue).
 * Only presentation: the status itself does not change.
 */
export function adListState(row: { status: string; startDate: string | null }): { label: string; tone: AppTone } {
  if (row.status === "active" && row.startDate && row.startDate.slice(0, 10) > mxTodayYmd()) {
    return { label: "Programado", tone: "blue" };
  }
  return { label: AD_STATUS_LABELS[row.status] ?? row.status, tone: AD_STATUS_TONE[row.status] ?? "gray" };
}

export const PILL_CLASS =
  "inline-flex h-[22px] max-w-full items-center gap-1 truncate whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-none";

export function adPill(tone: AppTone): string {
  return cn(PILL_CLASS, TONE_TILE_CLASS[tone]);
}

/** Metric numeral (impressions, clicks, CTR) in Inter Tight. */
export const METRIC_CLASS = "font-k-display font-bold tracking-[-0.02em] tabular-nums text-dash-ink";

/** Mono meta (dates, ids). */
export const MONO_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";
