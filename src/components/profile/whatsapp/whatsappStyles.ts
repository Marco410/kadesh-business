/**
 * Brand v2 class strings for WhatsApp Business (inbox, open chat, configuration, modals),
 * 2026-12-22. Builds on `sales/clientesStyles.ts`, `sales/detail_lead/detailLeadStyles.ts`,
 * `sales/workspaces/workspaceStyles.ts` and `usuarios/usuariosStyles.ts`: neutrals from
 * `--dash-*`, meaning in tints (`--tint-*`), strong orange `#f7945e` only for the one primary
 * action per screen (send, or «Iniciar conversación» when the 24 h window is closed; «Conectar»
 * in Configuración; the submit pill inside a modal).
 */
import { TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

export {
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
export {
  CARD_CLASS,
  FORM_LABEL_CLASS,
  INK_LINK_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_TITLE_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
export {
  SEGMENTED_SHELL_CLASS,
  WS_BACKDROP_CLASS as MODAL_BACKDROP_CLASS,
  WS_INPUT_CLASS as INPUT_CLASS,
  WS_MODAL_DESCRIPTION_CLASS as MODAL_DESCRIPTION_CLASS,
  WS_MODAL_FOOTER_CLASS as MODAL_FOOTER_CLASS,
  WS_MODAL_HEADER_CLASS as MODAL_HEADER_CLASS,
  WS_MODAL_PANEL_CLASS as MODAL_PANEL_CLASS,
  WS_MODAL_POSITION_CLASS as MODAL_POSITION_CLASS,
  segmentedButtonClass,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";
export { PAGE_TITLE_CLASS } from "kadesh/components/profile/usuarios/usuariosStyles";

/* ── Color mapping ──────────────────────────────────────────────────── */

/** Section tone: the sidebar's (WhatsApp = green). */
export const SECTION_TONE: AppTone = "green";

/** Small tinted chip (context of a chat, connection state…). */
export function toneChipClass(tone: AppTone): string {
  return `inline-flex h-[20px] max-w-full shrink-0 items-center gap-1 truncate rounded-full px-2 text-[0.7rem] font-semibold ${TONE_TILE_CLASS[tone]}`;
}

/**
 * Context of a conversation row → tint by meaning: Kadesh Pet invitation blue (Pet's accent),
 * «No le interesa» red (lost), new number and «Sin asignar» amber (waiting on someone),
 * internal chat and the assignee's name stay muted text.
 */
export type ChatContextTone = "muted" | "pet" | "warn" | "danger";

export const CONTEXT_TONE: Record<Exclude<ChatContextTone, "muted">, AppTone> = {
  pet: "blue",
  warn: "amber",
  danger: "red",
};

/**
 * 24 h window of Meta: open green (free text allowed), closing soon amber (last message from them
 * is more than 20 h old), closed red (only an approved template can be sent).
 */
export type WindowState = "open" | "closing" | "closed";

export const WINDOW_TONE: Record<WindowState, AppTone> = {
  open: "green",
  closing: "amber",
  closed: "red",
};

/** Connection of the company's number with Meta (Configuración). */
export type ConnectionState = "connected" | "pending" | "error" | "off";

export const CONNECTION_TONE: Record<ConnectionState, AppTone> = {
  connected: "green",
  pending: "amber",
  error: "red",
  off: "gray",
};

/**
 * Tinted notice box (warnings, results). `row`: icon + text side by side (top-aligned, or
 * `center` for one line); `block`: stacked text without an icon.
 */
export function noticeClass(tone: AppTone, layout: "row" | "center" | "block" = "row"): string {
  const shape =
    layout === "block" ? "block" : `flex gap-2.5 ${layout === "center" ? "items-center" : "items-start"}`;
  return `${shape} rounded-2xl p-3.5 text-sm leading-relaxed sm:p-4 ${TONE_TILE_CLASS[tone]}`;
}

/* ── Page ───────────────────────────────────────────────────────────── */

/** Small ink count badge (unread chats on the «Chats» pill, new messages on the jump button). */
export const INK_COUNT_BADGE_CLASS =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-dash-ink px-1.5 font-k-mono text-[0.66rem] font-semibold tabular-nums text-dash-on-ink";

/** Same badge when it sits on an ink pill (selected tab): inverted. */
export const ON_INK_COUNT_BADGE_CLASS =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-dash-on-ink px-1.5 font-k-mono text-[0.66rem] font-semibold tabular-nums text-dash-ink";

/* ── Inbox ──────────────────────────────────────────────────────────── */

/** Two-pane shell (list + chat): surface card, 24px radius. */
export const INBOX_SHELL_CLASS =
  "flex h-[calc(100dvh-17rem)] min-h-[460px] min-w-0 overflow-hidden rounded-[24px] border border-dash-line bg-dash-surface";

/** List column title ("Chats"). */
export const LIST_TITLE_CLASS =
  "font-k-display text-[1.05rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

const INK_PILL_BASE_CLASS = `inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-dash-ink font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-on-ink transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Ink pill (secondary action that is not the screen's orange: «Nueva», «Guardar como cliente»). */
export const INK_PILL_CLASS = inkPillClass("md");

/** Ink pill in two heights: `md` 40px (toolbars), `lg` 44px (form actions). */
export function inkPillClass(size: "md" | "lg"): string {
  return `${size === "lg" ? "h-11 px-5" : "h-10 px-4"} ${INK_PILL_BASE_CLASS}`;
}


/** Search box with a leading icon, 44px. */
export const SEARCH_INPUT_CLASS = `h-11 w-full rounded-full border border-dash-line-strong bg-dash-surface pl-10 pr-10 text-sm text-dash-ink placeholder:text-dash-faint [&::-webkit-search-cancel-button]:hidden ${FOCUS_RING_CLASS}`;

/** Filter chip: ink when selected, bordered surface otherwise. */
export function filterChipClass(active: boolean): string {
  return `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${FOCUS_RING_CLASS} ${
    active
      ? "border-dash-ink bg-dash-ink text-dash-on-ink"
      : "border-dash-line-strong bg-dash-surface text-dash-soft hover:border-dash-ink hover:text-dash-ink"
  }`;
}

/** Count inside a filter chip (mono). */
export function filterCountClass(active: boolean): string {
  return `font-k-mono text-[0.68rem] tabular-nums ${active ? "text-dash-on-ink/75" : "text-dash-faint"}`;
}

/** Native select drawn as a pill; add the tone classes (stage tint or the neutral surface). */
export const SELECT_PILL_BASE_CLASS = `cursor-pointer appearance-none truncate rounded-full border py-0 pl-3.5 pr-8 font-semibold disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Tinted look of a stage select (add the stage tint classes). */
export const SELECT_PILL_TINTED_CLASS = "border-transparent";

/** Neutral look of the stage filter while no stage is chosen. */
export const SELECT_PILL_NEUTRAL_CLASS =
  "border-dash-line-strong bg-dash-surface text-dash-soft hover:border-dash-ink hover:text-dash-ink";

/** Conversation row; the selected one sits on surface-2 with an ink bar (see `ROW_BAR_CLASS`). */
export function conversationRowClass(selected: boolean): string {
  return `relative flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors ${FOCUS_RING_CLASS} ${
    selected ? "bg-dash-surface-2" : "hover:bg-dash-hover"
  }`;
}

/** Ink marker on the left of the selected row. */
export const ROW_BAR_CLASS =
  "pointer-events-none absolute top-1/2 left-0.5 h-7 w-[3px] -translate-y-1/2 rounded-full bg-dash-ink";

/** Contact name in a row (Inter Tight). */
export function conversationNameClass(unread: boolean): string {
  return `truncate font-k-display text-[0.95rem] leading-tight tracking-[-0.01em] text-dash-ink ${
    unread ? "font-bold" : "font-semibold"
  }`;
}

/** Row time (mono). Unread: ink and bold. */
export function conversationTimeClass(unread: boolean): string {
  return `shrink-0 font-k-mono text-[0.68rem] tabular-nums ${
    unread ? "font-semibold text-dash-ink" : "text-dash-faint"
  }`;
}

/** Ink dot of an unread row. */
export const UNREAD_DOT_CLASS = "flex size-2.5 shrink-0 rounded-full bg-dash-ink";

/** Empty / no-results block inside the list or the chat pane. */
export const EMPTY_TITLE_CLASS =
  "font-k-display text-[1rem] font-bold tracking-[-0.01em] text-dash-ink";

/* ── Chat ───────────────────────────────────────────────────────────── */

/** Header row of the open chat. */
export const CHAT_HEADER_CLASS =
  "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-dash-line px-3 py-2.5 sm:px-4";

/** Contact name in the chat header (Inter Tight). */
export const CHAT_NAME_CLASS =
  "truncate font-k-display text-[1rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Phone under the name (mono). */
export const CHAT_PHONE_CLASS = "shrink-0 font-k-mono text-[0.72rem] tabular-nums text-dash-muted";

/** Round 40px icon button (back, close). */
export const ROUND_ICON_BUTTON_CLASS = `inline-flex size-10 shrink-0 items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink disabled:opacity-50 ${FOCUS_RING_CLASS}`;

/** Round 40px delete button: red tint on hover. */
export const ROUND_DELETE_BUTTON_CLASS = `inline-flex size-10 shrink-0 items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-tint-red hover:text-tint-red-fg disabled:opacity-50 ${FOCUS_RING_CLASS}`;

/** Neutral select (assignee). */
export const NEUTRAL_SELECT_CLASS = `h-10 min-w-0 cursor-pointer rounded-full border border-dash-line-strong bg-dash-surface px-3 text-xs text-dash-ink disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Messages area: a calm surface-2 (no dotted pattern), bubbles read on top of it. */
export const MESSAGES_AREA_CLASS =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain bg-dash-surface-2 px-3 pb-3 pt-1 sm:px-6";

/** Day separator (mono pill). */
export const DAY_SEPARATOR_CLASS =
  "rounded-full border border-dash-line bg-dash-surface px-3 py-1 font-k-mono text-[0.66rem] font-medium uppercase tracking-[0.07em] text-dash-muted";

/** Bubble shape and color: outgoing soft green with ink text, incoming surface with border. */
export function bubbleClass({
  outbound,
  continues,
  failed,
}: {
  outbound: boolean;
  continues: boolean;
  failed: boolean;
}): string {
  const side = outbound
    ? `bg-tint-green border border-transparent ${continues ? "" : "rounded-tr-md"}`
    : `bg-dash-surface border border-dash-line ${continues ? "" : "rounded-tl-md"}`;
  return `relative rounded-2xl px-2.5 pb-1.5 pt-1.5 text-[14.5px] leading-[1.45] text-dash-ink ${side} ${
    failed ? "ring-1 ring-tint-red-fg/60" : ""
  }`;
}

/** Time + ticks inside a bubble (mono). */
export const BUBBLE_META_CLASS =
  "ml-auto inline-flex shrink-0 translate-y-1 items-center gap-1 pl-3 font-k-mono text-[0.62rem] leading-none tabular-nums text-dash-muted";

/** «PLANTILLA · …» label on a template message (mono). */
export const TEMPLATE_LABEL_CLASS =
  "mb-1 font-k-mono text-[0.62rem] font-medium uppercase tracking-[0.07em] text-tint-green-fg";

/** Attachment chip inside a bubble. */
export const BUBBLE_ATTACHMENT_CLASS =
  "mb-1.5 flex items-center gap-2.5 rounded-xl border border-dash-line bg-dash-surface/70 px-3 py-2.5 text-sm font-medium text-dash-ink transition-colors hover:border-dash-line-strong";

/** Small ghost pill inside the messages area ("Ver mensajes anteriores"). */
export const AREA_GHOST_PILL_CLASS = `rounded-full border border-dash-line bg-dash-surface px-3 py-1 text-xs font-medium text-dash-muted transition-colors hover:border-dash-line-strong hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Composer bar. */
export const COMPOSER_BAR_CLASS =
  "flex items-end gap-2 border-t border-dash-line bg-dash-surface px-2 py-2.5 sm:px-3";

/** Composer textarea: 44px rounded field on surface. */
export const COMPOSER_INPUT_CLASS = `max-h-40 min-h-11 flex-1 resize-none rounded-[22px] border border-dash-line-strong bg-dash-surface px-4 py-2.5 text-[14.5px] leading-6 text-dash-ink placeholder:text-dash-faint disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Send: the screen's single strong orange, round, ink icon. */
export const SEND_BUTTON_CLASS = `inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f7945e] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Full-width strong orange pill (closed window: «Iniciar conversación»). */
export const ACCENT_BLOCK_PILL_CLASS = `inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#f7945e] px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Floating «go to latest» button. */
export const JUMP_BUTTON_CLASS = `absolute right-4 bottom-4 flex size-11 items-center justify-center rounded-full border border-dash-line bg-dash-surface text-dash-soft shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/* ── Configuration ──────────────────────────────────────────────────── */

/** Config card. */
export const CONFIG_CARD_CLASS = `${CARD_CLASS} p-4 sm:p-6`;

/** Mono card title row (tone tile + title). */
export const CARD_TITLE_ROW_CLASS = "flex items-center gap-2";

/** Card title text (mono, uppercase via CSS; the copy stays as written). */
export const CARD_TITLE_CLASS = META_CLASS;

/** Numbered step circle: ink; done = green check (see `STEP_DONE_CLASS`). */
export const STEP_NUMBER_CLASS =
  "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-dash-ink font-k-mono text-[0.72rem] font-semibold text-dash-on-ink";

export const STEP_DONE_CLASS = `mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${TONE_TILE_CLASS.green}`;

/** Step title (Inter Tight). */
export const STEP_TITLE_CLASS =
  "font-k-display text-[0.98rem] font-bold leading-tight tracking-[-0.01em] text-dash-ink";

/** Small ghost pill (copy instructions, cancel). */
export const SMALL_GHOST_PILL_CLASS = `inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-dash-line-strong bg-dash-surface px-3.5 text-xs font-semibold text-dash-ink transition-colors hover:border-dash-ink disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Danger text button («Quitar conexión»). */
export const DANGER_TEXT_BUTTON_CLASS = `inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-medium text-tint-red-fg transition-opacity hover:opacity-80 disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Solid danger pill («Sí, quitar»). */
export const DANGER_PILL_CLASS = `inline-flex min-h-9 items-center justify-center rounded-full bg-[#b91c1c] px-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-[#dc2626] ${FOCUS_RING_CLASS}`;

/** Inline code (permission names). */
export const CODE_CLASS =
  "rounded-md bg-dash-surface-2 px-1 py-0.5 font-k-mono text-[0.78em] text-dash-ink";

/** Eye toggle inside a secret input. */
export const SECRET_TOGGLE_CLASS = `absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Tiny round icon button (copy, show) next to a mono value. */
export const MINI_ICON_BUTTON_CLASS = `inline-grid size-8 shrink-0 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Selectable option row (phone numbers found, team members, templates). */
export const OPTION_ROW_CLASS = `flex w-full items-center gap-3 rounded-2xl border border-dash-line bg-dash-surface px-3.5 py-3 text-left text-sm transition-colors hover:border-dash-ink disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-dash-line ${FOCUS_RING_CLASS}`;
