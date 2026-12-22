/**
 * Brand v2 class strings and color mapping for the Kadesh AI section (2026-12-22).
 * Builds on `sales/clientesStyles.ts`, `sales/detail_lead/detailLeadStyles.ts` and
 * `sales/workspaces/workspaceStyles.ts`: neutrals from `--dash-*`, meaning in tints (`--tint-*`).
 * The violet→blue gradient (`ai-urim-fill` / `ai-urim-icon`) is Kadesh AI's identity and the only
 * gradient in the panel: the header mark and the one «activate / generate» action of a state.
 * Strong orange is left for the save action of a form (Información, Configuración).
 */
import { TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import {
  ACCENT_PILL_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
import {
  CARD_CLASS,
  INK_LINK_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
import {
  SEGMENTED_SHELL_CLASS,
  WS_INPUT_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";
import type { AiActionKind } from "./actionKinds";
import type { PillarState } from "./companyKnowledge";

export {
  CARD_CLASS,
  FOCUS_RING_CLASS,
  INK_LINK_CLASS,
  META_CLASS,
  SEGMENTED_SHELL_CLASS,
  SPINNER_CLASS,
};

/* ── Color mapping ──────────────────────────────────────────────────── */

/** Section tone: the soft tone of everything that is «of the AI» (meters, AI gaps, step labels). */
export const AI_TONE: AppTone = "violet";

/**
 * Kind of an AI action → tint. Same families as `EVENT_TONES` in constans.ts and the color
 * layer table in DESIGN.md: follow-up teal (event follow-up), quotation blue (proposal),
 * reactivate amber (waiting on the client), first contact soft orange (activity), prospecting
 * soft orange (Extracción), qualify gray (selected/discarded), message green (WhatsApp),
 * profile and «next step» violet (it is the AI's own suggestion).
 */
export const AI_KIND_TONE: Record<AiActionKind, AppTone> = {
  followUp: "teal",
  quote: "blue",
  cold: "amber",
  qualify: "gray",
  firstContact: "orange",
  prospect: "orange",
  profile: "violet",
  message: "green",
  general: "violet",
};

/**
 * Pipeline signal priority (1 = what the digest looks at first) → chip tint, adapted from
 * «high red, medium amber, low gray»: overdue follow-ups red, quotes without reply amber,
 * the two volume signals (uncontacted, cold) gray.
 */
export function signalPriorityTone(priority: number): AppTone {
  if (priority <= 1) return "red";
  if (priority === 2) return "amber";
  return "gray";
}

/** «Lo que sabe» per question: complete green, needs work amber, unanswered gray. */
export const PILLAR_STATE_TONE: Record<PillarState, AppTone> = {
  complete: "green",
  partial: "amber",
  empty: "gray",
};

/** AI status: live green, configured but untested amber, off gray. */
export type AiStatusKey = "live" | "untested" | "off";
export const AI_STATUS_TONE: Record<AiStatusKey, AppTone> = {
  live: "green",
  untested: "amber",
  off: "gray",
};

/* ── Chips ──────────────────────────────────────────────────────────── */

/** Tinted chip (status, priority, saved / unsaved). */
export function toneChipClass(tone: AppTone): string {
  return `inline-flex h-[22px] max-w-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-semibold ${TONE_TILE_CLASS[tone]}`;
}

/** Mono tinted chip («EMPIEZA AQUÍ», «PRIORIDAD 2»). */
export function toneMonoChipClass(tone: AppTone): string {
  return `inline-flex h-[20px] shrink-0 items-center whitespace-nowrap rounded-full px-2 font-k-mono text-[0.62rem] font-medium uppercase tracking-[0.06em] ${TONE_TILE_CLASS[tone]}`;
}

/** 6px dot in the current text color (inside a tinted chip). */
export const CHIP_DOT_CLASS = "size-1.5 shrink-0 rounded-full bg-current";

/* ── Page ───────────────────────────────────────────────────────────── */

/** Page title (same scale as the other migrated sections). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Header AI mark: same box as `ToneIcon size="page"`, filled with the AI gradient. */
export const AI_PAGE_MARK_CLASS =
  "ai-urim-fill inline-grid size-10 shrink-0 place-items-center rounded-[13px] sm:size-12 sm:rounded-[15px]";

/** Sub-tab (ink when selected). Sized to its label so «Configuración» fits a 390px phone. */
export function aiTabClass(selected: boolean): string {
  return `inline-flex h-9 min-w-0 flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[0.8rem] font-semibold transition-colors sm:flex-none sm:px-3.5 sm:text-sm ${FOCUS_RING_CLASS} ${
    selected ? "bg-dash-ink text-dash-on-ink" : "text-dash-muted hover:bg-dash-hover hover:text-dash-ink"
  }`;
}

/** Section card with padding. */
export const PANEL_CLASS = `${CARD_CLASS} p-4 sm:p-5`;

/** Card title in Inter Tight (overview, Información). */
export const CARD_HEADING_CLASS =
  "font-k-display text-[1.2rem] font-bold leading-tight tracking-[-0.02em] text-dash-ink";

/** Block on surface-2 inside a card (flow steps, signals, guide, credits). */
export const INSET_CLASS = "rounded-2xl border border-dash-line bg-dash-surface-2";

/** Quiet ink link with arrow («Ver clientes», «Editar», «Responder»). */
export const QUIET_LINK_CLASS = `${INK_LINK_CLASS} inline-flex items-center gap-1 text-sm font-semibold`;

/** Kadesh AI gradient pill: only the one «activate / generate» action of a state. */
export const AI_PILL_CLASS = `ai-urim-fill inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 font-k-display text-sm font-semibold tracking-[-0.01em] transition-[opacity,transform] duration-150 hover:opacity-95 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Secondary action (Regenerar, Probar conexión, Anterior). */
export const GHOST_BUTTON_CLASS = `${GHOST_PILL_CLASS} h-10 px-4 text-sm`;

/** 44px secondary action next to the save pill (Anterior, Probar conexión). */
export const GHOST_BUTTON_LG_CLASS = `${GHOST_PILL_CLASS} h-11 px-5 text-sm`;

/** Small ghost pill for card headers («Regenerar»). */
export const SMALL_GHOST_BUTTON_CLASS = `${GHOST_PILL_CLASS} h-9 px-3 text-[0.8rem] sm:px-3.5`;

/** The save action of a form: the screen's one strong-orange element. */
export const SAVE_PILL_CLASS = `${ACCENT_PILL_CLASS} h-11 justify-center px-5 text-sm`;

/* ── Forms ──────────────────────────────────────────────────────────── */

/** Mono field label. */
export const FIELD_LABEL_CLASS = `${META_CLASS} mb-2 block`;

/** 44px text input / select. */
export const INPUT_CLASS = WS_INPUT_CLASS;

/** Long answer (Información). */
export const TEXTAREA_CLASS = `min-h-[150px] w-full resize-y rounded-2xl border border-dash-line-strong bg-dash-surface px-4 py-3 text-[0.95rem] leading-relaxed text-dash-ink placeholder:text-dash-faint disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Hint under a field. */
export const FIELD_HINT_CLASS = "mt-1.5 text-xs text-dash-muted";

/** Selectable card (billing mode, provider guide): ink border when chosen. */
export function choiceCardClass(selected: boolean): string {
  return `rounded-2xl border text-left transition-colors ${
    selected
      ? "border-dash-ink bg-dash-surface-2"
      : "border-dash-line-strong bg-dash-surface hover:border-dash-ink"
  }`;
}

/** Inline feedback block (error, success) in a tint. */
export function noticeClass(tone: AppTone): string {
  return `rounded-2xl p-3.5 text-sm font-medium ${TONE_TILE_CLASS[tone]}`;
}

/* ── Meters ─────────────────────────────────────────────────────────── */

/** Flat violet progress track and fill (no gradient, no grow animation). */
export const METER_TRACK_CLASS = "h-2 w-full overflow-hidden rounded-full bg-tint-violet";
export const METER_FILL_CLASS = "h-full rounded-full bg-tint-violet-fg";
