/**
 * Brand v2 + color layer for Kadesh Pet → Avisos and Alertas de zona (2026-12-22).
 * Channel tones (who carries the notice) and delivery-status tones (what happened to it).
 * See README → «Rediseño v2: Kadesh Pet — Avisos, Alertas de zona, Tienda y Anuncios».
 */
import { Notification03Icon, SmartPhone01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";

export type NotificationChannel = "bell" | "push" | "whatsapp";

/** Channel → icon and tone: bell gray (always there), push blue (Kadesh Pet app), WhatsApp green. */
export const CHANNEL_STYLE: Record<NotificationChannel, { icon: IconSvgElement; tone: AppTone; label: string }> = {
  bell: { icon: Notification03Icon, tone: "gray", label: "Campana" },
  push: { icon: SmartPhone01Icon, tone: "blue", label: "Push" },
  whatsapp: { icon: WhatsappIcon, tone: "green", label: "WhatsApp" },
};

/** Dot of a channel filter chip (`AdminFilterChips` → `dot`). */
export const CHANNEL_DOT: Record<string, string> = {
  push: TONE_FILL_CLASS.blue,
  whatsapp: TONE_FILL_CLASS.green,
};

/** Bell: read teal, unread gray. */
export function bellTone(read: boolean): AppTone {
  return read ? "teal" : "gray";
}

/** Small tinted pill for dense rows (delivery status, zone state). */
export const STATUS_PILL_CLASS =
  "inline-flex h-[22px] max-w-full items-center gap-1 truncate whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-none";

export function statusPill(tone: AppTone): string {
  return cn(STATUS_PILL_CLASS, TONE_TILE_CLASS[tone]);
}

/** Gray mono chip (notice type, radius). */
export const MONO_CHIP_CLASS = cn(
  "inline-flex h-[22px] max-w-full items-center truncate whitespace-nowrap rounded-full px-2 font-k-mono text-[0.68rem] font-medium leading-none",
  TONE_TILE_CLASS.gray,
);

/** Mono meta line (email, phone, date, coordinates). */
export const MONO_META_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";
