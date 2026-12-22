/**
 * Brand v2 + color layer for Operaciones → Planes, Contenido (Blog, Correos) and Novedades
 * (2026-12-22). Tones that carry meaning across the three views and a few shared class strings.
 * See README → «Rediseño v2: Planes, Contenido y Novedades».
 */
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";

/**
 * Product of a post, category or release → tint. Negocios (SaaS) orange tint, Kadesh Pet blue
 * (the same product tones as Actividad), both products gray.
 */
export const PRODUCT_TONE: Record<string, AppTone> = {
  saas: "orange",
  pet: "blue",
  all: "gray",
};

export function productTone(product: string | null | undefined): AppTone {
  return (product && PRODUCT_TONE[product]) || "gray";
}

/** Dot class for a product filter chip (`AdminFilterChips` → `dot`). */
export function productDot(product: string | null | undefined): string | undefined {
  if (!product || !(product in PRODUCT_TONE)) return undefined;
  return TONE_FILL_CLASS[productTone(product)];
}

/**
 * Publication state of a post or release, from fields the lists already bring: published green,
 * published with a future date (hidden until then) blue, draft gray.
 */
export type PublishState = "published" | "scheduled" | "draft";

export const PUBLISH_STATE_TONE: Record<PublishState, AppTone> = {
  published: "green",
  scheduled: "blue",
  draft: "gray",
};

export function postPublishState(published: boolean, publishedAt: string | null | undefined): PublishState {
  if (!published) return "draft";
  if (publishedAt && new Date(publishedAt).getTime() > Date.now()) return "scheduled";
  return "published";
}

/** Release e-mail state → tint: sent green, will send on publish blue, none gray. */
export function releaseEmailTone(release: {
  emailedAt: string | null;
  notifyByEmail: boolean;
  isPublished: boolean;
}): AppTone {
  if (release.emailedAt) return "green";
  if (release.notifyByEmail && !release.isPublished) return "blue";
  return "gray";
}

/** Small tinted chip (category, tag, product inside a dense row). */
export const SMALL_CHIP_CLASS =
  "inline-flex h-[22px] max-w-full items-center gap-1 truncate whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-none";

export function smallChip(tone: AppTone): string {
  return cn(SMALL_CHIP_CLASS, TONE_TILE_CLASS[tone]);
}

/** Selectable option card or pill: selection in ink, never orange. */
export function optionClass(selected: boolean): string {
  return cn(
    "cursor-pointer border transition-[background-color,border-color,color] duration-150",
    FOCUS_RING_CLASS,
    selected
      ? "border-dash-ink bg-dash-surface-2 text-dash-ink"
      : "border-dash-line bg-dash-surface text-dash-soft hover:border-dash-line-strong hover:text-dash-ink",
  );
}

/** Toggle pill (tags of a post): ink fill when on, like the filter chips. */
export function togglePillClass(selected: boolean): string {
  return cn(
    "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color] duration-150 sm:min-h-10",
    FOCUS_RING_CLASS,
    selected
      ? "border-dash-ink bg-dash-ink text-dash-on-ink"
      : "border-dash-line bg-dash-surface text-dash-soft hover:border-dash-line-strong hover:text-dash-ink",
  );
}

/** Inline field error. */
export const FIELD_ERROR_CLASS = "mt-1.5 text-xs font-medium text-tint-red-fg";

/** Dashed upload zone (cover, category image) when there is no image yet. */
export const UPLOAD_ZONE_CLASS =
  "flex flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-dash-line-strong bg-dash-surface-2 text-sm text-dash-muted";

/** Header and footer of the hand-built editor modals (same look as `AdminModal`). */
export const MODAL_HEADER_CLASS =
  "sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-dash-line bg-dash-surface px-5 py-4 sm:px-6";
export const MODAL_FOOTER_CLASS =
  "sticky bottom-0 z-10 flex flex-col-reverse gap-2 border-t border-dash-line bg-dash-surface px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6";
export const MODAL_PANEL_CLASS =
  "pointer-events-auto w-full max-h-[92vh] overflow-y-auto rounded-t-3xl border border-dash-line bg-dash-surface font-dash text-dash-ink shadow-dash-lift sm:rounded-3xl";
export const MODAL_TITLE_CLASS = "font-k-display text-xl font-semibold tracking-[-0.02em] text-dash-ink";
export const MODAL_CLOSE_CLASS = `inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink disabled:opacity-60 ${FOCUS_RING_CLASS}`;
