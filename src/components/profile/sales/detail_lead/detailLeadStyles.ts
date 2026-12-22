/**
 * Brand v2 class strings for the lead detail and its modals.
 * Builds on `clientesStyles.ts`: neutrals from `--dash-*`, accent only for the one primary action.
 */
import { FOCUS_RING_CLASS, META_CLASS } from "../clientesStyles";

/** Card shell: surface, 20px radius, hairline border, no tinted header. */
export const CARD_CLASS = "min-w-0 rounded-[20px] border border-dash-line bg-dash-surface";

/** Card title: small mono uppercase label. */
export const CARD_TITLE_CLASS = META_CLASS;

/** Text input / select / textarea (rounded-xl, line-strong border, surface). */
export const INPUT_CLASS = `w-full min-w-0 rounded-xl border border-dash-line-strong bg-dash-surface px-3 py-2 text-sm text-dash-ink placeholder:text-dash-faint disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING_CLASS}`;

/** Inline link inside a value: ink with underline on hover. */
export const INK_LINK_CLASS = `rounded-sm text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Small link in the accent text color ("Abrir", "Ver en el mapa"). */
export const ACCENT_LINK_CLASS = `rounded-sm text-[#b55e22] underline-offset-2 hover:underline dark:text-[#ffa366] ${FOCUS_RING_CLASS}`;

/** Small bordered pill for quick contact actions (phone, WhatsApp, email). */
export const CONTACT_PILL_CLASS = `inline-flex h-8 max-w-full shrink-0 items-center gap-1.5 rounded-full border border-dash-line-strong bg-dash-surface px-3 text-[0.8rem] font-medium text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** WhatsApp glyph color (never a green fill). */
export const WHATSAPP_TEXT_CLASS = "text-[#1f8f4e] dark:text-[#3ecf7a]";

/** Spinner in ink (replaces the orange loaders). */
export const SPINNER_CLASS =
  "animate-spin rounded-full border-2 border-dash-ink border-t-transparent motion-reduce:animate-none";

/* ── Modals ─────────────────────────────────────────────────────────── */

/** Dimmed backdrop. Keep the z-index on the element (it differs per modal). */
export const MODAL_BACKDROP_CLASS = "bg-black/45";

/** Modal panel: surface, 24px radius, border. */
export const MODAL_PANEL_CLASS =
  "pointer-events-auto flex w-full flex-col overflow-hidden rounded-[24px] border border-dash-line bg-dash-surface shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)]";

/** Modal header row (title + close), hairline below. */
export const MODAL_HEADER_CLASS =
  "flex items-center justify-between gap-3 border-b border-dash-line px-5 py-4 sm:px-6";

/** Modal title in Inter Tight. */
export const MODAL_TITLE_CLASS =
  "font-k-display text-xl font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Smaller title for the read-only detail modals (activity, proposal, follow-up, task). */
export const MODAL_TITLE_SM_CLASS =
  "font-k-display text-lg font-bold leading-tight tracking-[-0.01em] text-dash-ink";

/** Round close button (the "×" glyph or an icon). */
export const MODAL_CLOSE_CLASS = `grid size-9 text-2xl leading-none shrink-0 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-surface-2 hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Section label inside a modal ("Actividades registradas", "Nueva actividad"); add the margin. */
export const MODAL_SECTION_LABEL_CLASS = META_CLASS;

/** Label above a value in the detail modals (dt-like). */
export const DETAIL_LABEL_CLASS = `${META_CLASS} mb-1`;

/** Form field label. */
export const FORM_LABEL_CLASS = "mb-1.5 block text-sm font-medium text-dash-soft";

/** Required asterisk. */
export const REQUIRED_MARK_CLASS = "text-[#c0392b] dark:text-[#ff7b6b]";

/** Primary submit inside a modal: accent pill, ink label. */
export const MODAL_PRIMARY_CLASS = `inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#f7945e] px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Secondary action inside a modal: ghost pill. */
export const MODAL_SECONDARY_CLASS = `inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink transition-[border-color,transform] duration-150 hover:border-dash-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Compact ghost button for row actions inside modal tables. */
export const MODAL_ROW_BUTTON_CLASS = `inline-flex items-center gap-1 rounded-full border border-dash-line-strong bg-dash-surface px-2.5 py-1 text-xs font-medium text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Ink variant of the row button (the row's main action). */
export const MODAL_ROW_BUTTON_INK_CLASS = `inline-flex items-center gap-1 rounded-full border border-dash-ink bg-dash-ink px-2.5 py-1 text-xs font-medium text-dash-on-ink transition-opacity hover:opacity-90 ${FOCUS_RING_CLASS}`;

/** Medium ghost button inside a modal body ("Ver archivo", etc.). */
export const MODAL_GHOST_MD_CLASS = `inline-flex items-center gap-1.5 rounded-full border border-dash-line-strong bg-dash-surface px-3 py-1.5 text-sm font-medium text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Table wrapper, header row and cells inside modals. */
export const MODAL_TABLE_WRAP_CLASS = "overflow-hidden rounded-xl border border-dash-line";
export const MODAL_TABLE_HEAD_ROW_CLASS = "border-b border-dash-line bg-dash-surface-2";
/** Header cell without alignment: prefix `text-left` / `text-right`. */
export const MODAL_TH_CLASS =
  "whitespace-nowrap px-3 py-2 font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] text-dash-muted";
