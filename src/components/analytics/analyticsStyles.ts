/**
 * Brand v2 class strings and color mapping for the customer Analítica section (2026-12-22).
 * Builds on `profile/sales/clientesStyles.ts`, the lead detail strings, the Cotizaciones table
 * classes and the Inicio dashboard: neutrals from `--dash-*`, meaning in tints (`--tint-*`).
 * The screen has no orange primary action (it only reads), so the strong orange does not appear.
 */
import type { AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

export { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
export { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
export {
  quotationTableWrapClass as TABLE_WRAP_CLASS,
  quotationTdClass as TD_CLASS,
  quotationThClass as TH_CLASS,
} from "kadesh/components/profile/sales/quotations/quotation-table-classes";

/** Section tone: the sidebar's (Analítica = teal). */
export const SECTION_TONE: AppTone = "teal";

/** Page title (same scale as the other migrated sections). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Card with inner padding. */
export const PANEL_CLASS = `${CARD_CLASS} p-4 sm:p-5`;

/** Card / group title in Inter Tight. */
export const HEADING_CLASS =
  "font-k-display text-[1.1rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Big KPI numeral (same as the Clientes strip and Inicio). */
export const KPI_VALUE_CLASS =
  "font-k-display text-[1.5rem] font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-[1.75rem]";

/** Bordered stat strip; cells draw their own dividers. */
export const STRIP_CLASS = "grid overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface";

/** Segmented control shell (period). */
export const SEGMENTED_CLASS =
  "inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-dash-line bg-dash-surface-2 p-1";

/** Segment: ink when selected, never orange. 44px on phones, 36px from sm. */
export function segmentClass(active: boolean): string {
  return `inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-3.5 text-sm font-medium transition-colors sm:h-9 ${FOCUS_RING_CLASS} ${
    active ? "bg-dash-ink text-dash-on-ink" : "text-dash-soft hover:bg-dash-hover hover:text-dash-ink"
  }`;
}

/** Numeral cell in a table. */
export const NUM_CLASS = "font-k-mono text-[0.8rem] tabular-nums";

/** Stalled count > 0 reads amber (waiting / pending family). */
export const STALLED_TEXT_CLASS = "font-semibold text-tint-amber-fg";

/** Row link of a stalled deal. */
export const ROW_LINK_CLASS = `flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-dash-hover ${FOCUS_RING_CLASS}`;
