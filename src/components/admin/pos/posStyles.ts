/**
 * Brand v2 + color layer for Operaciones → Kadesh POS (Resumen, Negocios, Planes, Actividad and
 * the business drawer), 2026-12-22. Kadesh POS has no product accent yet, so tones carry meaning
 * only (status, activity family) and the section tones come from the nav (Resumen gray, Negocios
 * green, Planes amber, Actividad blue). See README → «Kadesh POS — Rediseño v2».
 */
import {
  Building03Icon,
  Invoice01Icon,
  Login01Icon,
  PackageIcon,
  Settings02Icon,
  UserMultipleIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { POS_ACTIVITY_FILTERS, POS_STATUS_FILTERS } from "./constants";

// ─── Tones by meaning ────────────────────────────────────────────────────────────────────────

/**
 * Effective POS access (`effectivePosStatus`) → tint. Active (paying or free) green, trial blue
 * (also a plan picked during the trial, before its first charge), payment pending (grace) amber,
 * read-only (cannot sell: expired trial/grace or paused by hand) red, cancelled gray (closed, like
 * `cancelled` in Empresas). Unknown → gray.
 */
export const POS_STATUS_TONE: Record<string, AppTone> = {
  active: "green",
  trial: "blue",
  grace: "amber",
  read_only: "red",
  cancelled: "gray",
};

export function posStatusTone(status: string | null | undefined): AppTone {
  return (status && POS_STATUS_TONE[status]) || "gray";
}

/**
 * Activity family (`POS_ACTIVITY_FILTERS` / `PosActivity.category`) → icon + tint. Same meanings as
 * Operaciones → Actividad where they overlap: access teal, sales (money in) green, customers blue
 * (CRM), cash and shifts amber, catalog violet, settings gray.
 */
export const POS_ACTIVITY_STYLE: Record<string, { icon: IconSvgElement; tone: AppTone }> = {
  access: { icon: Login01Icon, tone: "teal" },
  cash: { icon: Wallet01Icon, tone: "amber" },
  sales: { icon: Invoice01Icon, tone: "green" },
  catalog: { icon: PackageIcon, tone: "violet" },
  customers: { icon: UserMultipleIcon, tone: "blue" },
  settings: { icon: Settings02Icon, tone: "gray" },
};

/** Fallback when a row's family is unknown (the feed rows do not bring it). */
export const POS_ACTIVITY_DEFAULT = { icon: Building03Icon, tone: "gray" as AppTone };

/** Status filter options with the dot of each status (same values and labels as `constants.ts`). */
export const POS_STATUS_FILTER_OPTIONS = POS_STATUS_FILTERS.map((option) => ({
  ...option,
  dot: option.value === "all" ? undefined : TONE_FILL_CLASS[posStatusTone(option.value)],
}));

/** Activity filter options with the dot of each family (same values and labels as `constants.ts`). */
export const POS_ACTIVITY_FILTER_OPTIONS = POS_ACTIVITY_FILTERS.map((option) => ({
  ...option,
  dot: option.value === "all" ? undefined : TONE_FILL_CLASS[POS_ACTIVITY_STYLE[option.value]?.tone ?? "gray"],
}));

/** Tinted pill classes (pass as `AdminStatusBadge className`). */
export function posPill(tone: AppTone): string {
  return TONE_TILE_CLASS[tone];
}

// ─── Shared class strings ────────────────────────────────────────────────────────────────────

/** List inside one surface, rows split by hairlines. */
export const LIST_CLASS = "divide-y divide-dash-line overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface";

/** Clickable list row (opens the business drawer): neutral hover, v2 focus ring. Add the padding. */
export const ROW_BUTTON_CLASS = cn(
  "flex w-full cursor-pointer items-center gap-3 py-3.5 text-left transition-colors duration-150 hover:bg-dash-hover focus-visible:-outline-offset-2 disabled:cursor-default",
  FOCUS_RING_CLASS,
);

/** Row padding: inside a list surface, or inside a section card (matches its p-5 md:p-6). */
export const ROW_PAD_CLASS = "px-4 sm:px-5";
export const ROW_PAD_IN_CARD_CLASS = "px-5 md:px-6";

/** Business / plan name in Inter Tight. */
export const NAME_CLASS = "font-k-display font-semibold tracking-[-0.01em] text-dash-ink";

/** Mono meta line (dates, ids, counts). */
export const MONO_META_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";

/** Mono uppercase label (inside cards, above a value). */
export const LABEL_CLASS = META_CLASS;

/** Quiet text link in ink (replaces the orange links). Add the text size where it is used. */
export const INK_LINK_CLASS = cn(
  "cursor-pointer rounded-sm font-semibold text-dash-ink underline-offset-2 hover:underline",
  FOCUS_RING_CLASS,
);

/** Label → value grid with hairlines (drawer facts). */
export const FACTS_CLASS = "grid gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line";

/** Hint strip (info gray, warning amber, danger red). */
export function hintClass(tone: "info" | "warning" | "danger"): string {
  return cn(
    "flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-sm",
    tone === "info" && "bg-dash-surface-2 text-dash-soft",
    tone === "warning" && TONE_TILE_CLASS.amber,
    tone === "danger" && TONE_TILE_CLASS.red,
  );
}

/** Selectable option card: selection in ink, never orange. */
export function optionClass(selected: boolean): string {
  return cn(
    "cursor-pointer border transition-[background-color,border-color,color] duration-150",
    selected
      ? "border-dash-ink bg-dash-surface-2 text-dash-ink"
      : "border-dash-line bg-dash-surface text-dash-soft hover:border-dash-line-strong hover:text-dash-ink",
  );
}
