/**
 * Brand v2 class strings for Espacios de trabajo (board, header and modals), 2026-12-21.
 * Builds on `clientesStyles.ts` and `detail_lead/detailLeadStyles.ts`: neutrals from `--dash-*`,
 * meaning in tints (`--tint-*`), strong orange only for the one primary action per screen.
 */
import { EVENT_TONES } from "kadesh/constants/constans";
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_TITLE_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
import type { SaasWorkspaceCrmStatus } from "kadesh/components/profile/sales/workspaces/queries";

export {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
export {
  INK_LINK_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

/* ── Board: CRM status families ─────────────────────────────────────── */

/** Pipeline families reused for the workspace CRM statuses (same five as Clientes). */
export type CrmStatusTone = "gray" | "blue" | "amber" | "green" | "red";

/** Default statuses seeded by kadesh-back (`SaasWorkspace.hooks.ts`). */
const CRM_STATUS_KEY_TONE: Record<string, CrmStatusTone> = {
  TODO: "gray",
  IN_PROGRESS: "blue",
  COMPLETED: "green",
  CANCELLED: "red",
};

/** Nearest family for a custom status color the company picked (hex `#rrggbb`). */
function toneFromHex(hex: string | null | undefined): CrmStatusTone {
  const match = /^#?([0-9a-f]{6})$/i.exec((hex ?? "").trim());
  if (!match) return "gray";
  const value = parseInt(match[1], 16);
  const r = ((value >> 16) & 255) / 255;
  const g = ((value >> 8) & 255) / 255;
  const b = (value & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  if (saturation < 0.2 || delta < 0.08) return "gray";
  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  hue = (hue * 60 + 360) % 360;
  if (hue < 18 || hue >= 330) return "red";
  if (hue < 65) return "amber";
  if (hue < 170) return "green";
  if (hue < 290) return "blue";
  return "red";
}

/**
 * Tint family of a workspace CRM status: the seeded keys map by meaning (Por hacer gray,
 * En progreso blue, Completado green, Cancelado red); custom statuses take the family closest
 * to the color the company picked in settings. The stored color does not change.
 */
export function crmStatusTone(
  status: Pick<SaasWorkspaceCrmStatus, "key" | "color"> | null | undefined,
): CrmStatusTone {
  if (!status) return "gray";
  return CRM_STATUS_KEY_TONE[status.key] ?? toneFromHex(status.color);
}

/** Solid dot of the status family (column headers). */
export function crmStatusDotClass(
  status: Pick<SaasWorkspaceCrmStatus, "key" | "color"> | null | undefined,
): string {
  return TONE_FILL_CLASS[crmStatusTone(status)];
}

/** Tinted pill of the status family (cards, settings rows). */
export function crmStatusPillClass(
  status: Pick<SaasWorkspaceCrmStatus, "key" | "color"> | null | undefined,
): string {
  return TONE_TILE_CLASS[crmStatusTone(status)];
}

/* ── Board: item types (same tones as the calendar, `EVENT_TONES`) ──── */

export type WorkspaceItemType = "tech" | "act" | "tasks" | "props";

export const ITEM_TYPE_TONE: Record<WorkspaceItemType, AppTone> = {
  tech: EVENT_TONES.task,
  act: EVENT_TONES.activity,
  tasks: EVENT_TONES.followup,
  props: EVENT_TONES.proposal,
};

/** Small tinted chip with the item type ("Tarea", "Actividad"…). */
export function itemTypeChipClass(type: WorkspaceItemType): string {
  return `inline-flex h-[20px] items-center rounded-full px-2 text-[0.7rem] font-semibold ${TONE_TILE_CLASS[ITEM_TYPE_TONE[type]]}`;
}

/** Dot in the item type tone (segmented tabs). */
export function itemTypeDotClass(type: WorkspaceItemType): string {
  return `size-[7px] shrink-0 rounded-full ${TONE_FILL_CLASS[ITEM_TYPE_TONE[type]]}`;
}

/** Board column: muted surface, 20px radius. Drop target turns the ring to ink. */
export const COLUMN_CLASS =
  "flex w-[17rem] shrink-0 flex-col overflow-hidden rounded-[20px] border bg-dash-surface-2 transition-[border-color,box-shadow] duration-150 sm:w-[18.5rem]";

/** Card on the board: surface, 16px radius, soft shadow on hover. */
export const CARD_CLASS =
  "group/card flex w-full shrink-0 overflow-hidden rounded-2xl border border-dash-line bg-dash-surface text-left transition-[border-color,box-shadow] duration-150 hover:border-dash-line-strong hover:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.35)]";

/** Drag handle on the left of a card (native HTML5 drag). */
export const DRAG_HANDLE_CLASS = `flex w-8 shrink-0 cursor-grab touch-none items-start justify-center pt-3 text-dash-faint transition-colors hover:bg-dash-hover hover:text-dash-ink active:cursor-grabbing ${FOCUS_RING_CLASS}`;

/** Card body (opens the edit modal). */
export const CARD_BODY_CLASS = `min-w-0 flex-1 py-3 pr-3 pl-1 text-left outline-none ${FOCUS_RING_CLASS}`;

/** Mono meta line on a card (dates, priority, amount). */
export const CARD_META_CLASS =
  "mt-1.5 font-k-mono text-[0.7rem] leading-relaxed text-dash-muted";

/** Empty column placeholder. */
export const COLUMN_EMPTY_CLASS =
  "shrink-0 rounded-2xl border border-dashed border-dash-line-strong px-3 py-8 text-center text-xs text-dash-muted";

/* ── Segmented control (ink when selected) ──────────────────────────── */

export const SEGMENTED_SHELL_CLASS =
  "inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-dash-line bg-dash-surface p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export function segmentedButtonClass(selected: boolean): string {
  return `inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors ${FOCUS_RING_CLASS} ${
    selected ? "bg-dash-ink text-dash-on-ink" : "text-dash-muted hover:bg-dash-hover hover:text-dash-ink"
  }`;
}

/* ── Modals ─────────────────────────────────────────────────────────── */

/** Backdrop; keep the z-index from the call site. */
export const WS_BACKDROP_CLASS = "fixed inset-0 bg-black/45";

/** Positioner: bottom sheet on phones, centered from `sm`. */
export const WS_MODAL_POSITION_CLASS =
  "pointer-events-none fixed inset-0 flex items-end justify-center pt-[max(1rem,env(safe-area-inset-top))] sm:items-center sm:p-4";

/** Panel: full-width sheet on phones (top corners only), 24px card from `sm`. */
export const WS_MODAL_PANEL_CLASS =
  "pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-y-auto overscroll-contain rounded-t-[24px] border border-b-0 border-dash-line bg-dash-surface pb-[env(safe-area-inset-bottom)] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] sm:max-h-[min(90dvh,760px)] sm:rounded-[24px] sm:border-b sm:pb-0";

/** Header block (title + description), hairline below. */
export const WS_MODAL_HEADER_CLASS = "border-b border-dash-line px-5 py-4 sm:px-6";

/** Modal title (Inter Tight). */
export const WS_MODAL_TITLE_CLASS = MODAL_TITLE_CLASS;

/** Description under the modal title. */
export const WS_MODAL_DESCRIPTION_CLASS = "mt-1 text-sm text-dash-muted";

/** Form body. */
export const WS_MODAL_FORM_CLASS = "space-y-4 px-5 py-5 sm:px-6";

/** Footer row: secondary + primary pills; stacked full-width on phones. */
export const WS_MODAL_FOOTER_CLASS =
  "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end";

/** Field label. */
export const WS_LABEL_CLASS = FORM_LABEL_CLASS;

/** Text input / select / textarea, 44px tap target. */
export const WS_INPUT_CLASS = `${INPUT_CLASS} min-h-11`;

/** Group box for checkbox lists ("Mostrar en este workspace"). */
export const WS_GROUP_CLASS = "space-y-3 rounded-2xl border border-dash-line bg-dash-surface-2 p-4";

/** Group title inside a group box. */
export const WS_GROUP_TITLE_CLASS = META_CLASS;

/** Native checkbox in ink. */
export const WS_CHECKBOX_CLASS =
  "mt-0.5 size-4 shrink-0 rounded border-dash-line-strong accent-[var(--dash-ink)]";

/** Inline link inside a modal ("Abrir lead"): ink, underline on hover. */
export const WS_MODAL_LINK_CLASS = `mt-2 inline-flex items-center gap-1 rounded-sm text-sm font-medium text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;
