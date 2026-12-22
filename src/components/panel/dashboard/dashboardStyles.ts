/**
 * Brand v2 class strings for the Inicio dashboard. Builds on the Clientes and lead detail
 * strings: neutrals from `--dash-*`, accent only for the one primary action and the chart peak.
 */
import {
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
import {
  ACCENT_LINK_CLASS,
  CARD_CLASS,
  INK_LINK_CLASS,
  MODAL_PRIMARY_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
import type { AppTone } from "kadesh/components/app-shell/tones";

export { ACCENT_LINK_CLASS, FOCUS_RING_CLASS, INK_LINK_CLASS, META_CLASS };

/** Section card: surface, 20px radius, hairline border. */
export const PANEL_CLASS = `${CARD_CLASS} p-5 md:p-6`;

/** Card title: small mono uppercase label. */
export const PANEL_TITLE_CLASS = META_CLASS;

/** Page title (same scale as Clientes). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Big KPI numeral (same as the Clientes stats strip). */
export const KPI_VALUE_CLASS =
  "font-k-display text-[1.65rem] font-bold leading-none tracking-[-0.04em] tabular-nums text-dash-ink sm:text-[1.9rem]";

/** Small bordered pill for the quick links under the greeting. */
export const QUICK_LINK_CLASS = `inline-flex h-9 items-center gap-1.5 rounded-full border border-dash-line-strong bg-dash-surface px-3.5 text-sm font-medium text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Secondary action ("Ver créditos", "Regenerar"). */
export const GHOST_BUTTON_CLASS = `${GHOST_PILL_CLASS} h-10 px-4 text-sm`;

/** The one primary action of a state (e.g. "Reintentar"). */
export const PRIMARY_BUTTON_CLASS = MODAL_PRIMARY_CLASS;

/** Row link in a list (lead, quotation, project name). */
export const ROW_LINK_CLASS = `block truncate rounded-sm text-[0.95rem] font-medium text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Small neutral status tag (mono-free, sentence case). */
export const TAG_CLASS =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dash-line px-2 py-0.5 text-xs font-medium text-dash-soft";

/** Kadesh AI link text (violet, never orange). */
export const AI_LINK_CLASS = `inline-flex items-center gap-1 rounded-sm text-sm font-medium text-violet-700 underline-offset-2 hover:underline dark:text-violet-300 ${FOCUS_RING_CLASS}`;

/* Status dots (same families as `PIPELINE_STATUS_DOT_CLASS`): color lives in an 8px dot, never in chips. */
const DOT_GRAY = "bg-[#9a9793]";
const DOT_BLUE = "bg-[#3b82f6] dark:bg-[#60a5fa]";
const DOT_AMBER = "bg-[#d97706] dark:bg-[#fbbf24]";
const DOT_GREEN = "bg-[#16a34a] dark:bg-[#4ade80]";
const DOT_RED = "bg-[#dc2626] dark:bg-[#f87171]";

export const DOT_BASE_CLASS = "inline-block size-2 shrink-0 rounded-full";
export const DOT_FALLBACK_CLASS = DOT_GRAY;

export const FOLLOW_UP_DOT_CLASS = {
  vencido: DOT_RED,
  hoy: DOT_AMBER,
  próximo: DOT_GRAY,
} as const;

/** Keys are `QUOTATION_STATUS` values. */
export const QUOTATION_DOT_CLASS: Record<string, string> = {
  draft: DOT_GRAY,
  sent: DOT_BLUE,
  accepted: DOT_GREEN,
  rejected: DOT_RED,
  expired: DOT_AMBER,
};

/** Keys are `PROJECT_STATUS` values. */
export const PROJECT_DOT_CLASS: Record<string, string> = {
  Pendiente: DOT_AMBER,
  "En proceso": DOT_BLUE,
  "En revisión": DOT_BLUE,
  Finalizado: DOT_GREEN,
  Cancelado: DOT_GRAY,
};

/* ── Color layer (2026-12-21) ───────────────────────────────────────── */

/** Tinted status chip (follow-up, quotation, project): soft tone background, fg text, currentColor dot. */
export const TONE_CHIP_CLASS =
  "inline-flex h-[22px] max-w-full shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-semibold";

/** Follow-up agenda: overdue red, today amber (pending), upcoming blue (scheduled). */
export const FOLLOW_UP_TONE = {
  vencido: "red",
  hoy: "amber",
  próximo: "blue",
} as const satisfies Record<string, AppTone>;

/** Keys are `QUOTATION_STATUS` values (same families as `QUOTATION_DOT_CLASS`). */
export const QUOTATION_TONE: Record<string, AppTone> = {
  draft: "gray",
  sent: "blue",
  accepted: "green",
  rejected: "red",
  expired: "amber",
};

/** Keys are `PROJECT_STATUS` values (same families as `PROJECT_DOT_CLASS`). */
export const PROJECT_TONE: Record<string, AppTone> = {
  Pendiente: "amber",
  "En proceso": "blue",
  "En revisión": "blue",
  Finalizado: "green",
  Cancelado: "gray",
};
