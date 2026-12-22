/**
 * Brand v2 class strings for Vendedores (list, cards and detail modal), 2026-12-22.
 * Builds on `clientesStyles.ts`, `detail_lead/detailLeadStyles.ts` and `workspaceStyles.ts`:
 * neutrals from `--dash-*`, meaning in tints (`--tint-*`), strong orange only for the one
 * primary action per screen ("Gestionar vendedores").
 */
import { EVENT_TONES } from "kadesh/constants/constans";
import type { AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

export {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FIELD_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
export {
  CARD_CLASS,
  INK_LINK_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_TITLE_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
export {
  SEGMENTED_SHELL_CLASS,
  segmentedButtonClass,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

/* ── Color mapping (same meaning as StatsSection and the calendar) ──── */

/** Section tone: the sidebar's (Vendedores = blue). */
export const SECTION_TONE: AppTone = "blue";

/** Seller metrics → tones. Leads like Clientes (blue); the rest as `EVENT_TONES`. */
export const METRIC_TONE = {
  leads: "blue",
  activities: EVENT_TONES.activity,
  proposals: EVENT_TONES.proposal,
  followUps: EVENT_TONES.followup,
  commission: "orange",
} as const satisfies Record<string, AppTone>;

/* ── Page ───────────────────────────────────────────────────────────── */

/** Page title (same scale as the other migrated sections). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Search field with a leading icon, 44px tap target. */
export const SEARCH_INPUT_CLASS = `h-11 w-full rounded-full border border-dash-line-strong bg-dash-surface pl-10 pr-4 text-sm text-dash-ink placeholder:text-dash-faint ${FOCUS_RING_CLASS}`;

/** Card for a state message (no company, error, no results). */
export const STATE_CARD_CLASS = `${CARD_CLASS} p-6 sm:p-8`;

/* ── Seller card ────────────────────────────────────────────────────── */

export const SELLER_CARD_CLASS =
  "flex min-w-0 flex-col rounded-[20px] border border-dash-line bg-dash-surface p-5 transition-[border-color,box-shadow] duration-150 hover:border-dash-line-strong hover:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.35)]";

/** Seller name (Inter Tight). */
export const SELLER_NAME_CLASS =
  "truncate font-k-display text-[1.05rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Contact line under the name (email / phone): mono, muted, ink on hover. */
export const SELLER_CONTACT_CLASS = `flex min-w-0 items-center gap-1.5 rounded-sm font-k-mono text-[0.72rem] text-dash-muted transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Bordered strip of stat cells (2×2 on cards). */
export const STAT_STRIP_CLASS =
  "grid grid-cols-2 overflow-hidden rounded-2xl border border-dash-line";

/** Stat numeral (Inter Tight). */
export const STAT_VALUE_CLASS =
  "font-k-display text-[1.45rem] font-bold leading-none tracking-[-0.04em] tabular-nums text-dash-ink";

/** Stat label (mono uppercase); wraps instead of truncating in narrow cells. */
export const STAT_LABEL_CLASS = `${META_CLASS} min-w-0 break-words text-[0.62rem] leading-[1.35]`;

/** Commission numeral: accent text, the one orange numeral (as in the Clientes stats strip). */
export const COMMISSION_VALUE_CLASS =
  "font-k-display text-[1.05rem] font-bold tracking-[-0.02em] tabular-nums text-[#b55e22] dark:text-[#ffa366]";

/** Small tinted badge ("Verificado", "10% comisión"). Pair with `TONE_TILE_CLASS[tone]`. */
export const TONE_BADGE_CLASS =
  "inline-flex h-[24px] shrink-0 items-center gap-1 rounded-full px-2.5 text-[0.74rem] font-semibold";

/* ── Detail modal ───────────────────────────────────────────────────── */

/** Positioner: bottom sheet on phones, centered from `sm`. */
export const DETAIL_POSITION_CLASS =
  "pointer-events-none fixed inset-0 z-[80] flex items-end justify-center pt-[max(1rem,env(safe-area-inset-top))] sm:items-center sm:p-4";

/** Panel: full-width sheet on phones (top corners only), 24px card from `sm`; body scrolls inside. */
export const DETAIL_PANEL_CLASS =
  "pointer-events-auto flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] border border-b-0 border-dash-line bg-dash-surface pb-[env(safe-area-inset-bottom)] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] sm:max-h-[min(90dvh,760px)] sm:rounded-[24px] sm:border-b sm:pb-0";

/** Section card inside the modal. */
export const DETAIL_SECTION_CLASS = `${CARD_CLASS} p-4`;

/** Section title row: mono label with a small tone tile. */
export const DETAIL_SECTION_TITLE_CLASS = `${META_CLASS} flex items-center gap-2`;

/** List inside a section card: hairlines between rows. */
export const DETAIL_LIST_CLASS = "divide-y divide-dash-line";

/** Bordered list card (tabs Clientes, Actividad, Propuestas, Seguimientos). */
export const DETAIL_LIST_CARD_CLASS = `${CARD_CLASS} divide-y divide-dash-line overflow-hidden`;

/** Mono meta line (dates, status, amount). */
export const DETAIL_META_CLASS = "font-k-mono text-[0.7rem] leading-relaxed text-dash-muted";

/** Neutral chip (username, alta, opportunity level, follow-up status). */
export const META_CHIP_CLASS =
  "inline-flex h-[22px] items-center rounded-full border border-dash-line bg-dash-surface-2 px-2 font-k-mono text-[0.68rem] text-dash-soft";

/** "Ver todo" link in a section title row. */
export const SEE_ALL_CLASS = `inline-flex min-h-9 items-center gap-1 rounded-sm text-xs font-semibold text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Contact pill in the summary (mailto / tel), 44px tap target. */
export const CONTACT_ACTION_CLASS = `inline-flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-dash-line-strong bg-dash-surface px-3.5 text-sm text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Missing contact placeholder. */
export const CONTACT_EMPTY_CLASS =
  "inline-flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-dashed border-dash-line-strong px-3.5 text-sm text-dash-faint";

/** "Desasignar": secondary pill that turns red on hover. */
export const UNASSIGN_BUTTON_CLASS = `inline-flex min-h-11 shrink-0 self-start sm:self-auto items-center justify-center gap-2 rounded-full border border-dash-line-strong bg-dash-surface px-4 text-sm font-semibold text-dash-soft transition-colors hover:border-tint-red-fg hover:bg-tint-red hover:text-tint-red-fg disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING_CLASS}`;

/** Native checkbox in ink. */
export const CHECKBOX_CLASS =
  "size-4 shrink-0 rounded border-dash-line-strong accent-[var(--dash-ink)] disabled:opacity-50";

/** Empty block inside a tab. */
export const EMPTY_BLOCK_CLASS =
  "rounded-2xl border border-dashed border-dash-line-strong px-4 py-8 text-center text-sm text-dash-muted";
