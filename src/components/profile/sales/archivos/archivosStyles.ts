/**
 * Brand v2 class strings and color mapping for Archivos (2026-12-22).
 * Builds on `sales/clientesStyles.ts`, `sales/detail_lead/detailLeadStyles.ts` and the Cotizaciones
 * table classes: neutrals from `--dash-*`, meaning in tints (`--tint-*`), strong orange only for the
 * one primary action of the screen (the "Subir archivo" submit pill).
 */
import {
  File01Icon,
  Doc01Icon,
  Image01Icon,
  Pdf01Icon,
  Xls01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CARD_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

export {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
export {
  CARD_CLASS,
  FORM_LABEL_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
export {
  quotationIconButtonClass as ROW_ICON_BUTTON_CLASS,
  quotationIconButtonDangerClass as ROW_DANGER_BUTTON_CLASS,
  quotationTableWrapClass as TABLE_WRAP_CLASS,
  quotationTdClass as TD_CLASS,
  quotationThClass as TH_CLASS,
} from "kadesh/components/profile/sales/quotations/quotation-table-classes";
export { WS_INPUT_CLASS as INPUT_CLASS } from "kadesh/components/profile/sales/workspaces/workspaceStyles";

/* ── Color mapping ──────────────────────────────────────────────────── */

/** Section tone: the sidebar's (Archivos = amber). */
export const SECTION_TONE: AppTone = "amber";

export type FileKind = "pdf" | "image" | "sheet" | "doc" | "other";

/**
 * File type → tile tint, icon and short mono label. The backend does not send a mime type or a
 * size, so the kind comes from the extension of the stored file URL (query string ignored):
 * PDF red, image violet, spreadsheet green, text document blue, anything else gray.
 */
export const FILE_KIND: Record<FileKind, { tone: AppTone; icon: IconSvgElement; label: string }> = {
  pdf: { tone: "red", icon: Pdf01Icon, label: "PDF" },
  image: { tone: "violet", icon: Image01Icon, label: "Imagen" },
  sheet: { tone: "green", icon: Xls01Icon, label: "Hoja" },
  doc: { tone: "blue", icon: Doc01Icon, label: "Documento" },
  other: { tone: "gray", icon: File01Icon, label: "Archivo" },
};

const EXTENSION_KIND: Record<string, FileKind> = {
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  svg: "image",
  heic: "image",
  avif: "image",
  xls: "sheet",
  xlsx: "sheet",
  csv: "sheet",
  ods: "sheet",
  doc: "doc",
  docx: "doc",
  odt: "doc",
  rtf: "doc",
  txt: "doc",
};

/** Lowercase extension of a URL path ("" when there is none). */
export function fileExtension(url: string | null | undefined): string {
  if (!url) return "";
  const path = url.split(/[?#]/)[0] ?? "";
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

export function fileKindOf(url: string | null | undefined): FileKind {
  return EXTENSION_KIND[fileExtension(url)] ?? "other";
}

/* ── Page ───────────────────────────────────────────────────────────── */

/** Page title (same scale as the other migrated sections). */
export const PAGE_TITLE_CLASS =
  "font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink";

/** Card with inner padding (upload form, state messages). */
export const PADDED_CARD_CLASS = `${CARD_CLASS} p-4 sm:p-6`;

/** Card title in Inter Tight. */
export const CARD_HEADING_CLASS =
  "font-k-display text-[1.1rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** File name in a row (Inter Tight). */
export const FILE_NAME_CLASS =
  "truncate font-k-display text-[0.98rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** File name on a phone row: wraps to two lines instead of truncating next to the actions. */
export const FILE_NAME_WRAP_CLASS =
  "line-clamp-2 break-words font-k-display text-[0.98rem] font-bold leading-tight tracking-[-0.015em] text-dash-ink";

/** Mono meta in a row (type, date). */
export const ROW_META_CLASS = "font-k-mono text-[0.72rem] tabular-nums text-dash-muted";

/** Neutral category chip. */
export const CATEGORY_CHIP_CLASS =
  "inline-flex h-[24px] max-w-full shrink-0 items-center whitespace-nowrap rounded-full border border-dash-line bg-dash-surface-2 px-2.5 text-[0.76rem] font-medium text-dash-soft";

/** 32px file-type tile; add `TONE_TILE_CLASS[tone]`. */
export const FILE_TILE_CLASS = "inline-grid size-8 shrink-0 place-items-center rounded-[10px]";

/** Dashed v2 dropzone (the `<label>` wrapping the hidden file input). */
export function dropzoneClass(selected: boolean, disabled: boolean): string {
  return `flex min-h-[132px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed px-4 py-5 text-center transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[#a8561f] dark:has-[input:focus-visible]:outline-[#ffa366] ${
    selected
      ? "border-dash-ink bg-dash-surface-2"
      : "border-dash-line-strong bg-dash-surface hover:border-dash-ink hover:bg-dash-hover"
  } ${disabled ? "pointer-events-none opacity-60" : ""}`;
}

/** Native select with the v2 field look. */
export const SELECT_CLASS = `min-h-11 w-full min-w-0 rounded-xl border border-dash-line-strong bg-dash-surface px-3 py-2 text-sm text-dash-ink disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING_CLASS}`;
