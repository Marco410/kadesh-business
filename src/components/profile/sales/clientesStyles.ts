import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";

/**
 * Brand v2 class strings shared by the Clientes view (header, toolbar, table, board).
 * Neutrals come from the `--dash-*` tokens; the orange accent is only for the one primary
 * action per screen (`ACCENT_PILL_CLASS`) and the commission numeral.
 */

/** Focus ring: 2px accent-strong outline, offset (DESIGN.md → Shapes). */
export const FOCUS_RING_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]";

/** Small uppercase mono meta (labels, column headers). */
export const META_CLASS =
  "font-k-mono text-[0.66rem] font-medium uppercase tracking-[0.07em] text-dash-muted";

/** Accent split pill (orange fill, ink label). */
export const ACCENT_PILL_CLASS = `group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#f7945e] font-k-display font-semibold tracking-[-0.01em] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Ink circle on the right of the accent pill. */
export const ACCENT_PILL_DOT_CLASS =
  "grid size-9 shrink-0 place-items-center rounded-full bg-[#141414] text-white";

/** Ghost pill: bordered surface, secondary action. */
export const GHOST_PILL_CLASS = `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface font-k-display font-semibold tracking-[-0.01em] text-dash-ink transition-[border-color,transform] duration-150 hover:border-dash-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-dash-line-strong motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

/** Text field inside a filter popover or the phone sheet. */
export const FIELD_CLASS = `h-10 w-full rounded-xl border border-dash-line-strong bg-dash-surface px-3 text-sm text-dash-ink placeholder:text-dash-faint ${FOCUS_RING_CLASS}`;

/** Round 28px icon button (copy phone, WhatsApp). */
export const MINI_ICON_BUTTON_CLASS = `inline-flex size-7 shrink-0 items-center justify-center rounded-full transition-colors ${FOCUS_RING_CLASS}`;

/** Faint accent tint for selected rows and cards. */
export const SELECTED_TINT_CLASS = "bg-[color-mix(in_srgb,#f7945e_9%,transparent)]";

/**
 * Color layer (2026-12-21): lead source chip tint. Google Maps = blue, INEGI = teal, manual or
 * any other source = gray. Values are the exact `TechBusinessLead.source` strings.
 */
export function leadSourceToneClass(source: string | null | undefined): string {
  if (source === "Google Maps") return TONE_TILE_CLASS.blue;
  if (source === "INEGI") return TONE_TILE_CLASS.teal;
  return TONE_TILE_CLASS.gray;
}
