/**
 * Brand v2 + color layer for Operaciones → Actividad, Errores and Seguridad (2026-12-22).
 * One tone per event family and per product, shared by the timeline (Actividad, Inicio, 360),
 * the filter chips (color dot) and the Errores table. See README → «Rediseño v2: Actividad,
 * Errores y Seguridad».
 */
import {
  AiMagicIcon,
  Alert02Icon,
  Bone01Icon,
  Bug01Icon,
  CodeIcon,
  InformationCircleIcon,
  ServerStack01Icon,
  WifiDisconnected01Icon,
  Calendar03Icon,
  Coins01Icon,
  CreditCardIcon,
  CursorPointer01Icon,
  Login01Icon,
  MapsLocation01Icon,
  SecurityBlockIcon,
  Shield01Icon,
  UserMultipleIcon,
  UserSettings01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { TONE_FILL_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import {
  ACTIVITY_APPS,
  ACTIVITY_APP_FILTERS,
  ACTIVITY_STATUS_FILTERS,
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_FILTERS,
} from "../constants";

/**
 * Event family (`AdminActivityItem.type`) → icon + tint. Repeats the meanings used elsewhere in
 * Operaciones: extraction and credits orange tint, payments green, access teal, CRM blue, AI violet,
 * team violet (Personas), WhatsApp green, calendar amber (tasks), Kadesh Pet blue (product),
 * security amber (Seguridad), errors red; Kadesh actions and navigation gray.
 */
export const ACTIVITY_TYPE_STYLE: Record<string, { icon: IconSvgElement; tone: AppTone }> = {
  auth: { icon: Login01Icon, tone: "teal" },
  extraction: { icon: MapsLocation01Icon, tone: "orange" },
  crm: { icon: UserMultipleIcon, tone: "blue" },
  team: { icon: UserSettings01Icon, tone: "violet" },
  ai: { icon: AiMagicIcon, tone: "violet" },
  credits: { icon: Coins01Icon, tone: "orange" },
  billing: { icon: CreditCardIcon, tone: "green" },
  whatsapp: { icon: WhatsappIcon, tone: "green" },
  calendar: { icon: Calendar03Icon, tone: "amber" },
  admin: { icon: Shield01Icon, tone: "gray" },
  product: { icon: CursorPointer01Icon, tone: "gray" },
  errors: { icon: Alert02Icon, tone: "red" },
  pet: { icon: Bone01Icon, tone: "blue" },
  security: { icon: SecurityBlockIcon, tone: "amber" },
};

export function activityTypeStyle(type: string | null | undefined) {
  return (type && ACTIVITY_TYPE_STYLE[type]) || ACTIVITY_TYPE_STYLE.admin;
}

/**
 * Product of the request (`app`) → tint: Negocios orange tint, Kadesh Pet blue (web and its mobile
 * app are the same product). Kadesh POS and anything unknown stay gray until it gets its own accent.
 */
export const ACTIVITY_APP_TONE: Record<string, AppTone> = {
  "business-web": "orange",
  "pet-web": "blue",
  "pet-mobile": "blue",
};

export function activityAppTone(app: string | null | undefined): AppTone {
  return (app && ACTIVITY_APP_TONE[app]) || "gray";
}

/** Dot class for a filter chip of an event family (`AdminFilterChips` → `dot`). */
export function activityTypeDot(type: string | null | undefined): string | undefined {
  if (!type) return undefined;
  return TONE_FILL_CLASS[activityTypeStyle(type).tone];
}

/** Dot class for an app filter chip. */
export function activityAppDot(app: string | null | undefined): string | undefined {
  if (!app) return undefined;
  return TONE_FILL_CLASS[activityAppTone(app)];
}

/** Family filter chips with the dot of each family's tint (same values and labels as the constants). */
export const ACTIVITY_TYPE_FILTER_OPTIONS = ACTIVITY_TYPE_FILTERS.map((option) => ({
  ...option,
  dot: activityTypeDot(ACTIVITY_TYPES.find((type) => type.slug === option.value)?.type),
}));

/** App filter chips with the product dot. */
export const ACTIVITY_APP_FILTER_OPTIONS = ACTIVITY_APP_FILTERS.map((option) => ({
  ...option,
  dot: activityAppDot(ACTIVITY_APPS.find((app) => app.slug === option.value)?.value),
}));

/** Status chips: «Con error» with a red dot. */
export const ACTIVITY_STATUS_FILTER_OPTIONS = ACTIVITY_STATUS_FILTERS.map((option) => ({
  ...option,
  dot: option.value === "errors" ? TONE_FILL_CLASS.red : undefined,
}));

/** Small tinted chip (product, "Error"). */
export const SMALL_CHIP_CLASS =
  "inline-flex h-5 items-center whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-none";

export function toneChip(tone: AppTone): string {
  return `${SMALL_CHIP_CLASS} ${TONE_TILE_CLASS[tone]}`;
}

/** Error issue status → tint: open red, resolved green, ignored gray; reopened amber. */
export const ERROR_STATUS_TONE: Record<string, AppTone> = {
  open: "red",
  resolved: "green",
  ignored: "gray",
};

export function errorStatusTone(status: string, reopened: boolean): AppTone {
  if (reopened) return "amber";
  return ERROR_STATUS_TONE[status] ?? "gray";
}

/**
 * Error issue origin → icon + tint, as a severity cue: server failures, crashed screens and code
 * errors red; connection drops and screens that did not load amber (often the network, not
 * Kadesh); the low-priority hydration warning gray.
 */
export function errorKindStyle(issue: { type: string; kind: string | null }): { icon: IconSvgElement; tone: AppTone } {
  if (issue.type !== "app.client_error") return { icon: ServerStack01Icon, tone: "red" };
  switch (issue.kind) {
    case "network":
      return { icon: WifiDisconnected01Icon, tone: "amber" };
    case "chunk":
      return { icon: Alert02Icon, tone: "amber" };
    case "warning":
      return { icon: InformationCircleIcon, tone: "gray" };
    case "script":
      return { icon: CodeIcon, tone: "red" };
    default:
      return { icon: Bug01Icon, tone: "red" };
  }
}

/** Mono block for stack traces and user agents: surface-2, its own scroll. */
export const CODE_BLOCK_CLASS =
  "max-h-64 overflow-auto rounded-[12px] border border-dash-line bg-dash-surface-2 p-3 font-k-mono text-[11px] leading-relaxed text-dash-soft";
