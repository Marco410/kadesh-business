/**
 * Brand v2 class strings for Usuarios (list and the create/edit form), 2026-12-22.
 * Builds on `sales/clientesStyles.ts`, `sales/detail_lead/detailLeadStyles.ts`,
 * `sales/workspaces/workspaceStyles.ts` and the Cotizaciones table classes: neutrals from
 * `--dash-*`, meaning in tints (`--tint-*`), strong orange only for the one primary action
 * per screen ("Nuevo usuario" on the list, the submit pill inside the form).
 */
import { Role } from "kadesh/constants/constans";
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

export {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
export {
  CARD_CLASS,
  FORM_LABEL_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
export { WS_INPUT_CLASS as INPUT_CLASS } from "kadesh/components/profile/sales/workspaces/workspaceStyles";
export {
  quotationIconButtonClass as ROW_ICON_BUTTON_CLASS,
  quotationTableWrapClass as TABLE_WRAP_CLASS,
  quotationTdClass as TD_CLASS,
  quotationThClass as TH_CLASS,
} from "kadesh/components/profile/sales/quotations/quotation-table-classes";

/* ── Color mapping ──────────────────────────────────────────────────── */

/** Section tone: the sidebar's (Usuarios = teal). */
export const SECTION_TONE: AppTone = "teal";

/**
 * Role → tint by meaning: whoever administers (platform admin, company admin, Gerencia) violet;
 * Vendedor blue (the Vendedores section tone); company user, base user and author gray.
 */
const ROLE_TONE: Record<string, AppTone> = {
  [Role.ADMIN]: "violet",
  [Role.ADMIN_COMPANY]: "violet",
  [Role.GERENCIA]: "violet",
  [Role.VENDEDOR]: "blue",
  [Role.USER_COMPANY]: "gray",
  [Role.USER]: "gray",
  [Role.AUTHOR]: "gray",
};

export function roleTone(roleName: string): AppTone {
  return ROLE_TONE[roleName] ?? "gray";
}

/** Tinted role chip. */
export function roleChipClass(roleName: string): string {
  return `inline-flex h-[24px] max-w-full shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-[0.76rem] font-semibold ${TONE_TILE_CLASS[roleTone(roleName)]}`;
}

/** Small solid dot in the role tone (role cards in the form). */
export function roleDotClass(roleName: string): string {
  return `size-2 shrink-0 rounded-full ${TONE_FILL_CLASS[roleTone(roleName)]}`;
}

/**
 * Access state of a user (there is no active/suspended field on `User`, so the chip shows how
 * module access is decided): explicit list with keys green, explicit empty list amber (the person
 * enters no module), no list (role fallback) gray, protected (not editable by Gerencia) gray.
 */
export type AccessTone = "green" | "amber" | "gray";

export function accessChipClass(tone: AccessTone): string {
  return `inline-flex h-[24px] max-w-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[0.76rem] font-semibold ${TONE_TILE_CLASS[tone]}`;
}

/* ── Page ───────────────────────────────────────────────────────────── */

/** Page title (same scale as the other migrated sections). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Search field with a leading icon, 44px tap target. */
export const SEARCH_INPUT_CLASS = `h-11 w-full rounded-full border border-dash-line-strong bg-dash-surface pl-10 pr-4 text-sm text-dash-ink placeholder:text-dash-faint ${FOCUS_RING_CLASS}`;

/** Card for a state message (no company, no results). */
export const STATE_CARD_CLASS = `${CARD_CLASS} p-6 sm:p-8`;

/** Person name in a row (Inter Tight). */
export const PERSON_NAME_CLASS =
  "truncate font-k-display text-[0.98rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Email under the name: mono, muted. */
export const PERSON_EMAIL_CLASS = "truncate font-k-mono text-[0.72rem] text-dash-muted";

/* ── Form ───────────────────────────────────────────────────────────── */

/** Section card of the form. */
export const FORM_SECTION_CLASS = `${CARD_CLASS} p-4 sm:p-5`;

/** Section title (Inter Tight). */
export const FORM_SECTION_TITLE_CLASS =
  "font-k-display text-[1.05rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Hint under a section title. */
export const FORM_SECTION_HINT_CLASS = "mt-1 text-xs text-dash-muted";

/** Round 44px ghost button ("Volver a la lista"). */
export const ROUND_GHOST_BUTTON_CLASS = `inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-dash-line-strong bg-dash-surface text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Selectable role card: ink border when chosen. */
export function roleCardClass(checked: boolean, helpOpen: boolean): string {
  return `flex h-full flex-col rounded-2xl border px-3 py-3 transition-colors ${
    checked ? "border-dash-ink bg-dash-surface-2" : "border-dash-line-strong bg-dash-surface"
  } ${helpOpen ? "ring-2 ring-dash-line-strong" : ""}`;
}

/** "?" button inside a role card. */
export function roleHelpButtonClass(open: boolean): string {
  return `inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${FOCUS_RING_CLASS} ${
    open ? "bg-dash-ink text-dash-on-ink" : "text-dash-faint hover:bg-dash-hover hover:text-dash-ink"
  }`;
}

/** Native checkbox in ink. */
export const CHECKBOX_CLASS =
  "size-4 shrink-0 rounded border-dash-line-strong accent-[var(--dash-ink)]";

/** Permission module card (mono title row + chips). */
export const MODULE_CARD_CLASS = "rounded-2xl border border-dash-line bg-dash-surface-2 p-3";

/** Mono counter chip ("2/5"). */
export const COUNT_CHIP_CLASS =
  "inline-flex h-[22px] items-center rounded-full border border-dash-line bg-dash-surface px-2 font-k-mono text-[0.68rem] tabular-nums text-dash-soft";

/** Permission toggle chip: ink when on, bordered surface when off. The input inside is sr-only. */
export function permissionChipClass(on: boolean): string {
  return `inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[#a8561f] dark:has-[input:focus-visible]:outline-[#ffa366] ${
    on
      ? "border-dash-ink bg-dash-ink text-dash-on-ink"
      : "border-dash-line-strong bg-dash-surface text-dash-soft hover:border-dash-ink hover:text-dash-ink"
  }`;
}

/** Small ghost pill ("Marcar todos", "Cerrar"). */
export const SMALL_GHOST_PILL_CLASS = `inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border border-dash-line-strong bg-dash-surface px-3.5 text-xs font-semibold text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Sticky action bar at the bottom of the form (canvas glass so it reads above the cards). */
export const FORM_FOOTER_CLASS =
  "sticky bottom-0 z-10 -mx-1 flex flex-col-reverse gap-2 border-t border-dash-line bg-[color-mix(in_srgb,var(--dash-canvas)_90%,transparent)] px-1 py-3 backdrop-blur sm:flex-row sm:justify-end sm:gap-3";

/** Mono group title inside the form ("Gerencia" in the help panel). */
export const GROUP_TITLE_CLASS = META_CLASS;
