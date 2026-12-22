/**
 * Brand v2 class strings for the Analítica tables (same language as the Clientes and Cotizaciones
 * tables): hairline-bordered shell that scrolls inside its card, mono header on surface-2, quiet rows.
 */
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";

/** Table shell inside a section card: wide tables scroll here, never the page. */
export const TABLE_WRAP_CLASS = "min-w-0 overflow-x-auto rounded-[14px] border border-dash-line";

/** Header cell without padding (`cn` does not merge: add your own px/py). */
export const TH_BASE_CLASS =
  "border-b border-dash-line bg-dash-surface-2 text-left align-bottom font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] whitespace-nowrap text-dash-muted";

/** Header cell: mono uppercase on surface-2. */
export const TH_CLASS = `${TH_BASE_CLASS} px-3 py-2.5`;

/** Body cell without padding nor vertical alignment. */
export const TD_BASE_CLASS = "border-b border-dash-line";

/** Body cell (color and size come from the row or the cell). */
export const TD_CLASS = `${TD_BASE_CLASS} px-3 py-2.5 align-middle`;

/** Body row: no border on the last one. */
export const ROW_CLASS = "[&:last-child>td]:border-b-0";

/** Clickable row that opens a company 360. */
export const CLICK_ROW_CLASS = `${ROW_CLASS} cursor-pointer transition-colors hover:bg-dash-hover`;

/** Company name button inside a clickable row. */
export const COMPANY_LINK_CLASS = `cursor-pointer rounded-sm text-left font-semibold text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Small tinted count chip (e.g. stalled leads). Add the tone's tile class. */
export const COUNT_CHIP_CLASS =
  "inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-semibold tabular-nums";
