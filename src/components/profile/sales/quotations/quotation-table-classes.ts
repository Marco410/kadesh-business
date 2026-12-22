/**
 * Brand v2 class strings for Cotizaciones (list, detail and their modals). Builds on
 * `../clientesStyles.ts` and `../detail_lead/detailLeadStyles.ts`: neutrals from `--dash-*`,
 * strong orange only for the one primary action per screen.
 */
import { FOCUS_RING_CLASS } from "../clientesStyles";

/** Table shell: surface, 20px radius, hairline border (same as the Clientes table). */
export const quotationTableWrapClass =
  "overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface";

/** Header cell: mono uppercase on surface-2. Prefix-free; add `text-right` where needed. */
export const quotationThClass =
  "border-b border-dash-line bg-dash-surface-2 px-3.5 py-3 text-left font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] whitespace-nowrap text-dash-muted";

/** Body cell. No color or size here (`cn` does not merge): the row/table sets them. */
export const quotationTdClass =
  "border-b border-dash-line px-3.5 py-3 align-middle";

/** Clickable table row (whole row opens the detail). */
export const quotationRowClass = `cursor-pointer text-dash-soft transition-colors [&:last-child>td]:border-b-0 hover:bg-dash-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]`;

/** Money numeral in Inter Tight (totals in rows and cards). */
export const quotationMoneyClass =
  "font-k-display font-semibold tracking-[-0.02em] tabular-nums text-dash-ink";

/** Round pager button (same as `LeadsPageNav`). */
export const quotationPageButtonClass = `inline-flex h-[34px] min-w-[34px] items-center justify-center gap-1 rounded-full px-2.5 text-sm font-medium text-dash-ink transition-colors hover:bg-dash-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${FOCUS_RING_CLASS}`;

/** Round icon button for a row action (edit). 44px on phones, 36px from md. */
export const quotationIconButtonClass = `inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-dash-line-strong bg-dash-surface text-dash-ink transition-colors hover:border-dash-ink disabled:cursor-not-allowed disabled:opacity-45 md:size-9 ${FOCUS_RING_CLASS}`;

/** Danger variant of the row icon button (delete). */
export const quotationIconButtonDangerClass = `inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-dash-line-strong bg-dash-surface text-[#b42318] transition-colors hover:border-[#b42318] disabled:cursor-not-allowed disabled:opacity-45 md:size-9 dark:text-[#f87171] dark:hover:border-[#f87171] ${FOCUS_RING_CLASS}`;

/** Ink pill: strong secondary action that is not the page's orange one ("Agregar línea"). */
export const quotationInkPillClass = `inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-dash-ink px-4 font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-on-ink transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Checkbox in ink (no orange). */
export const quotationCheckboxClass = `size-4 shrink-0 rounded border-dash-line-strong accent-[var(--dash-ink)] ${FOCUS_RING_CLASS}`;
