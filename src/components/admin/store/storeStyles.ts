/**
 * Brand v2 + color layer for Kadesh Pet → Tienda (2026-12-22). Stock tones, the small chips of the
 * dense rows and a few class strings. The state maps (payment, fulfilment, product, coupon, source)
 * live in `constants.ts`. See README → «Rediseño v2: Kadesh Pet — Avisos, Alertas de zona, Tienda y Anuncios».
 */
import { TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { STORE_INVENTORY, STORE_SOURCE } from "./constants";

/** Same as `STORE_LOW_STOCK` in kadesh-back (`models/Pet/Store/constants.ts`): «quedan pocos» from here down. */
export const STORE_LOW_STOCK = 5;

/**
 * Stock of a product → label + tone. Out of stock red, low amber, in stock green; sold on Mercado
 * Libre or made to order gray (no stock is counted here). Same labels as before the redesign.
 */
export function stockState(row: {
  source: string;
  inventoryPolicy: string;
  stockTotal: number;
}): { text: string; tone: AppTone; warn: boolean } {
  if (row.source === STORE_SOURCE.MERCADO_LIBRE) return { text: "Se vende en Mercado Libre", tone: "gray", warn: false };
  if (row.inventoryPolicy === STORE_INVENTORY.UNTRACKED) return { text: "Sobre pedido", tone: "gray", warn: false };
  if (row.stockTotal <= 0) return { text: "Sin stock", tone: "red", warn: true };
  return {
    text: `${row.stockTotal.toLocaleString("es-MX")} en stock`,
    tone: row.stockTotal <= STORE_LOW_STOCK ? "amber" : "green",
    warn: false,
  };
}

/** Small chip for dense rows (stock, payment method, source). */
export const CHIP_CLASS =
  "inline-flex h-[22px] max-w-full items-center gap-1.5 truncate whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-none";

export function toneChip(tone: AppTone): string {
  return cn(CHIP_CLASS, TONE_TILE_CLASS[tone]);
}

/** Money in Inter Tight (prices, totals). */
export const MONEY_CLASS = "font-k-display font-bold tracking-[-0.02em] tabular-nums text-dash-ink";

/** Mono meta (folio, SKU, dates, ids). */
export const MONO_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";

/** Order folio / code in mono ink. */
export const CODE_CLASS = "font-k-mono text-[0.8rem] font-semibold tracking-[0.02em] text-dash-ink";

/** Thumbnail frame (product cover, category image, line item). */
export const THUMB_CLASS = "shrink-0 rounded-[12px] border border-dash-line object-cover";
export const THUMB_EMPTY_CLASS =
  "flex shrink-0 items-center justify-center rounded-[12px] border border-dash-line bg-dash-surface-2 text-dash-faint";

/** Quiet clickable row inside a card list (summary lists). */
export const LIST_BUTTON_CLASS = cn(
  "flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-1.5 py-2 text-left transition-colors hover:bg-dash-hover",
  FOCUS_RING_CLASS,
);

/** Selectable option (radio card, pill): selection in ink, never orange. */
export function storeOptionClass(selected: boolean): string {
  return cn(
    "cursor-pointer border transition-[background-color,border-color,color] duration-150",
    FOCUS_RING_CLASS,
    selected
      ? "border-dash-ink bg-dash-surface-2 text-dash-ink"
      : "border-dash-line bg-dash-surface text-dash-soft hover:border-dash-line-strong hover:text-dash-ink",
  );
}

/** Package status (`StoreShipment.status`) → tint, in the order a package goes through them. */
export const SHIPMENT_STATUS_TONE: Record<string, AppTone> = {
  pending: "gray",
  pending_approval: "amber",
  requested: "blue",
  label_created: "blue",
  in_transit: "teal",
  delivered: "green",
  exception: "red",
  returned: "gray",
  cancelled: "gray",
};

/** One payment attempt (`StorePayment.status`) → tint: paid green, in review amber, failed red, the rest gray. */
export const PAYMENT_ATTEMPT_TONE: Record<string, AppTone> = {
  pending: "gray",
  in_review: "amber",
  succeeded: "green",
  failed: "red",
  cancelled: "gray",
  refunded: "gray",
};
