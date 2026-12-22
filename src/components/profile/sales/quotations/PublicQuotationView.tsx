"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CallIcon,
  Invoice01Icon,
  Mail01Icon,
  PrinterIcon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { BrandScope } from "kadesh/components/brand";
import { Routes } from "kadesh/core/routes";
import { formatMoney } from "kadesh/utils/format-currency";
import { formatDateShort } from "kadesh/utils/format-date";
import { QUOTATION_DISCOUNT_TYPE_OPTIONS } from "kadesh/constants/constans";
import type { SaasQuotationDetail } from "./queries";
import { QuotationStatusPill } from "./QuotationStatusPill";
import {
  quotationFadeUp,
  quotationMotionTransition,
  quotationStagger,
} from "./motion";

const KADESH_PRIMARY = "#f7945e";

function normalizeHexColor(input: string | null | undefined): string | null {
  if (!input) return null;
  const t = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t;
  if (/^#[0-9a-fA-F]{3}$/.test(t)) return t;
  return null;
}

/** Ink or white text for the monogram, whichever reads on the company's own color. */
function monogramTextColor(hex: string): string {
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const channel = (offset: number) => {
    const c = parseInt(full.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return luminance > 0.36 ? "#141414" : "#ffffff";
}

function formatRowDiscount(
  type: string | null | undefined,
  value: number | null | undefined,
  currency: string,
): string {
  if (type == null || value == null || Number.isNaN(value)) return "—";
  const normalized = type.trim().toLowerCase();
  if (!normalized || normalized === "none") return "—";
  if (normalized === "percent") return `${value}%`;
  if (normalized === "amount") return formatMoney(value, currency);
  return String(value);
}

function sellerName(detail: SaasQuotationDetail): string {
  return (
    [
      detail.assignedSeller?.name,
      detail.assignedSeller?.lastName,
      detail.assignedSeller?.secondLastName,
    ]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(" ") || "Equipo comercial"
  );
}

function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

function telHref(phone: string): string {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

function whatsappHref(phone: string): string {
  const digits = phoneDigits(phone);
  if (!digits) return "";
  const withCountry = digits.length === 10 ? `52${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

function isExpired(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  return end.getTime() < Date.now();
}

/*
 * Brand v2 classes for the public quotation (`/cotizacion/[slug]`). They read the public `--k-*`
 * tokens (not `--dash-*`) and live here, not in `quotation-table-classes.ts`, so the panel views
 * that share this folder are not touched.
 */
const pageClass =
  "public-quotation min-h-screen px-4 pt-5 pb-32 sm:px-6 sm:pt-10 md:pb-12 print:min-h-0 print:bg-white print:p-0";

const linkClass =
  "underline decoration-k-line decoration-1 underline-offset-[3px] transition-colors hover:decoration-k-ink";

const monoLabelClass =
  "font-k-mono text-[0.68rem] font-medium uppercase tracking-[0.07em] text-k-ink-muted";

const thClass =
  "border-b border-k-line bg-k-tile px-3 py-3 text-left font-k-mono first:pl-4 last:pr-4 print:px-2 print:first:pl-3 print:last:pr-3 text-[0.66rem] font-medium uppercase tracking-[0.07em] whitespace-nowrap text-k-ink-muted";

const tdClass =
  "border-b border-k-line px-3 py-3.5 align-top first:pl-4 last:pr-4 print:px-2 print:py-2.5 print:first:pl-3 print:last:pr-3";

const moneyClass = "whitespace-nowrap tabular-nums";

const inkPillClass =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-k-ink px-4.5 font-k-display text-[0.92rem] font-semibold tracking-[-0.01em] text-k-on-ink transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] motion-reduce:transition-none";

const ghostPillClass =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-k-line bg-k-surface px-4.5 font-k-display text-[0.92rem] font-semibold tracking-[-0.01em] text-k-ink transition-colors duration-150 hover:border-k-ink motion-reduce:transition-none";

const roundGhostClass =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-k-line bg-k-surface text-k-ink transition-colors hover:border-k-ink";

/**
 * Print always comes out light: the document resets the `--k-*` and status tint tokens to their
 * light values, so a visitor in dark mode still gets a white page with dark text.
 */
function PrintLightTokens() {
  return (
    <style jsx global>{`
      @media print {
        html,
        body {
          background: #ffffff !important;
          color-scheme: light !important;
        }
        .public-quotation {
          color-scheme: light;
          --k-canvas: #ffffff;
          --k-surface: #ffffff;
          --k-tile: #efedea;
          --k-ink: #141414;
          --k-ink-body: #3b3b3b;
          --k-ink-muted: #6b6b6b;
          --k-line: #e4e1dc;
          --k-on-ink: #ffffff;
          --tint-blue: #e8f0ff;
          --tint-blue-fg: #1d4ed8;
          --tint-green: #e6f6ec;
          --tint-green-fg: #157a3b;
          --tint-amber: #fdf3e0;
          --tint-amber-fg: #b45309;
          --tint-red: #fdeaea;
          --tint-red-fg: #b91c1c;
          --tint-gray: #efedea;
          --tint-gray-fg: #57534e;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
      }
    `}</style>
  );
}

/** Quiet Kadesh credit under the document; the customer's brand leads the page. */
function MadeWithKadesh() {
  return (
    <p className="mt-6 text-center print:hidden">
      <Link
        href={Routes.home}
        className="font-k-mono text-[0.68rem] uppercase tracking-[0.07em] text-k-ink-muted transition-colors hover:text-k-ink"
      >
        Hecha con Kadesh
      </Link>
    </p>
  );
}

export function PublicQuotationMessage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <BrandScope
      as="main"
      className="flex min-h-screen flex-col items-center justify-center px-4 py-16"
    >
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={quotationMotionTransition(reduce)}
        className="w-full max-w-md rounded-k-card border border-k-line bg-k-surface p-6 text-center shadow-k-soft sm:p-8"
      >
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-k-tile text-k-ink-muted">
          <HugeiconsIcon icon={Invoice01Icon} size={22} />
        </span>
        <h1 className="mt-4 text-balance font-k-display text-[1.35rem] font-bold leading-[1.15] tracking-[-0.025em] text-k-ink">
          {title}
        </h1>
        <p className="mt-2 text-pretty text-[0.95rem] leading-relaxed text-k-ink-body">
          {children}
        </p>
      </motion.div>
      <MadeWithKadesh />
    </BrandScope>
  );
}

export function PublicQuotationSkeleton() {
  return (
    <BrandScope as="main" className={pageClass}>
      <div className="mx-auto mb-4 flex w-full max-w-[55rem] items-center justify-between gap-3">
        <div className="h-4 w-44 rounded-full dash-shimmer" />
        <div className="hidden gap-2 md:flex">
          <div className="h-11 w-32 rounded-full dash-shimmer" />
          <div className="h-11 w-28 rounded-full dash-shimmer" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[55rem] rounded-k-card border border-k-line bg-k-surface px-5 py-6 shadow-k-soft sm:px-10 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="size-12 shrink-0 rounded-2xl dash-shimmer" />
            <div className="space-y-2">
              <div className="h-6 w-44 rounded-full dash-shimmer" />
              <div className="h-3 w-56 rounded-full dash-shimmer" />
            </div>
          </div>
          <div className="h-[26px] w-24 rounded-full dash-shimmer" />
        </div>
        <div className="mt-8 h-32 rounded-[20px] dash-shimmer" />
        <div className="mt-8 h-3 w-24 rounded-full dash-shimmer" />
        <div className="mt-3 h-56 rounded-[20px] dash-shimmer" />
        <div className="mt-6 ml-auto h-28 w-full max-w-sm rounded-[20px] dash-shimmer" />
      </div>
      <p className="sr-only">Cargando cotización</p>
    </BrandScope>
  );
}

export default function PublicQuotationView({
  detail,
}: {
  detail: SaasQuotationDetail;
}) {
  const reduce = useReducedMotion();
  const fadeUp = quotationFadeUp(reduce);
  const company = detail.company ?? null;
  const primary = normalizeHexColor(company?.colorPrimary) ?? KADESH_PRIMARY;
  const cc = detail.currency?.trim() || "MXN";
  const showDiscount = Boolean(detail.showDiscount);
  const showNotes = detail.showNotes ?? true;
  const products = detail.quotationProducts ?? [];
  const expired = isExpired(detail.validUntil);
  const sellerPhone =
    detail.assignedSeller?.businessPhone ||
    detail.assignedSeller?.phone ||
    company?.contactPhone ||
    "";
  const sellerEmail =
    detail.assignedSeller?.businessEmail ||
    detail.assignedSeller?.email ||
    company?.contactEmail ||
    "";
  const wa = sellerPhone ? whatsappHref(sellerPhone) : "";

  const handlePrint = () => window.print();

  return (
    <BrandScope as="main" className={pageClass}>
      <PrintLightTokens />
      <motion.div
        className="mx-auto w-full max-w-[55rem]"
        variants={quotationStagger(reduce, 0.04)}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={fadeUp}
          transition={quotationMotionTransition(reduce)}
          className="mb-4 flex items-center justify-between gap-3 print:hidden"
        >
          <p className="min-w-0 text-sm text-k-ink-muted">
            Propuesta de {company?.name || "la empresa"}.
          </p>
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className={ghostPillClass}
              >
                <HugeiconsIcon icon={WhatsappIcon} size={17} />
                WhatsApp
              </a>
            ) : null}
            <button type="button" onClick={handlePrint} className={inkPillClass}>
              <HugeiconsIcon icon={PrinterIcon} size={17} />
              Imprimir
            </button>
          </div>
        </motion.div>

        <motion.article
          variants={fadeUp}
          transition={quotationMotionTransition(reduce)}
          className="rounded-k-card border border-k-line bg-k-surface px-5 py-6 text-k-ink shadow-k-soft sm:px-10 sm:py-10 print:rounded-none print:border-0 print:px-0 print:py-0 print:shadow-none"
        >
          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5">
              {company?.logo?.url ? (
                <Image
                  src={company.logo.url}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className="size-12 shrink-0 rounded-2xl border border-k-line bg-white object-contain p-1"
                />
              ) : (
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-k-display text-lg font-bold"
                  style={{ background: primary, color: monogramTextColor(primary) }}
                  aria-hidden
                >
                  {(company?.name || "C").charAt(0)}
                </span>
              )}
              <div className="min-w-0">
                <h1 className="text-balance font-k-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[1.85rem]">
                  {company?.name || "Cotización"}
                </h1>
                <p className={`mt-1.5 ${monoLabelClass}`}>
                  Cotización {detail.quotationNumber}
                  <span aria-hidden className="mx-1.5">·</span>
                  {formatDateShort(detail.createdAt, false)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:flex-col sm:items-end">
              <QuotationStatusPill status={detail.status} />
              {detail.validUntil ? (
                <p
                  className={`font-k-mono text-[0.68rem] font-medium uppercase tracking-[0.07em] ${
                    expired ? "text-tint-red-fg" : "text-k-ink-muted"
                  }`}
                >
                  {expired
                    ? `Venció el ${formatDateShort(detail.validUntil, false)}`
                    : `Vigente hasta ${formatDateShort(detail.validUntil, false)}`}
                </p>
              ) : null}
            </div>
          </header>

          {expired ? (
            <p className="mt-5 rounded-2xl bg-tint-red px-4 py-3 text-sm leading-relaxed text-tint-red-fg">
              Esta cotización ya no está vigente. Escribe al asesor para una
              versión actualizada.
            </p>
          ) : null}

          <div className="mt-7 grid grid-cols-1 overflow-hidden rounded-[20px] border border-k-line sm:grid-cols-2 print:break-inside-avoid">
            <div className="min-w-0 p-4 sm:p-5">
              <h2 className={monoLabelClass}>Cliente</h2>
              <p className="mt-2 font-semibold text-k-ink">
                {detail.lead?.businessName || "Cliente"}
              </p>
              {detail.lead?.address ? (
                <p className="mt-1 text-sm leading-relaxed text-k-ink-body">
                  {detail.lead.address}
                </p>
              ) : null}
              {detail.project?.name ? (
                <p className="mt-1 text-sm text-k-ink-muted">
                  Proyecto: {detail.project.name}
                </p>
              ) : null}
            </div>
            <div className="min-w-0 border-t border-k-line p-4 sm:border-t-0 sm:border-l sm:p-5">
              <h2 className={monoLabelClass}>Asesor</h2>
              <p className="mt-2 font-semibold text-k-ink">{sellerName(detail)}</p>
              {sellerEmail ? (
                <p className="mt-1 truncate text-sm text-k-ink-body">
                  <a href={`mailto:${sellerEmail}`} className={linkClass}>
                    {sellerEmail}
                  </a>
                </p>
              ) : null}
              {sellerPhone ? (
                <p className="mt-1 text-sm tabular-nums text-k-ink-body">
                  <a href={telHref(sellerPhone)} className={linkClass}>
                    {sellerPhone}
                  </a>
                </p>
              ) : null}
            </div>
          </div>

          <section className="mt-8">
            <h2 className={monoLabelClass}>Conceptos</h2>
            {products.length === 0 ? (
              <p className="mt-3 rounded-[20px] border border-dashed border-k-line px-4 py-8 text-center text-sm text-k-ink-muted">
                Esta cotización no tiene conceptos todavía.
              </p>
            ) : (
              <>
                <ul className="mt-3 divide-y divide-k-line overflow-hidden rounded-[20px] border border-k-line md:hidden print:hidden">
                  {products.map((p) => (
                    <li key={p.id} className="px-4 py-3.5">
                      <p className="font-medium leading-snug text-k-ink">
                        {p.description || "—"}
                      </p>
                      <div className="mt-2 flex items-end justify-between gap-3">
                        <p className="min-w-0 font-k-mono text-[0.72rem] leading-relaxed tracking-[0.02em] text-k-ink-muted">
                          {p.quantity ?? "—"} × {formatMoney(p.unitPrice, cc)}
                          {showDiscount &&
                          p.discountType &&
                          p.discountType !== "none"
                            ? ` · desc. ${formatRowDiscount(p.discountType, p.discountValue, cc)}`
                            : ""}
                        </p>
                        <p className={`shrink-0 font-k-display font-semibold tracking-[-0.01em] text-k-ink ${moneyClass}`}>
                          {formatMoney(p.lineTotal, cc)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 hidden overflow-x-auto rounded-[20px] border border-k-line md:block print:block print:overflow-hidden">
                  <table className="w-full border-separate border-spacing-0 text-sm print:text-[0.72rem]">
                    <thead>
                      <tr>
                        <th className={`${thClass} min-w-[11rem] print:min-w-0`}>Descripción</th>
                        <th className={`${thClass} text-right`}>Cant.</th>
                        <th className={`${thClass} text-right`}>P. unit.</th>
                        {showDiscount ? (
                          <>
                            <th className={`${thClass} text-right`}>Tipo desc.</th>
                            <th className={`${thClass} text-right`}>Descuento</th>
                          </>
                        ) : null}
                        <th className={`${thClass} text-right`}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr
                          key={p.id}
                          className="break-inside-avoid text-k-ink-body [&:last-child>td]:border-b-0"
                        >
                          <td className={`${tdClass} text-k-ink`}>
                            {p.description || "—"}
                          </td>
                          <td className={`${tdClass} text-right tabular-nums`}>
                            {p.quantity ?? "—"}
                          </td>
                          <td className={`${tdClass} text-right ${moneyClass}`}>
                            {formatMoney(p.unitPrice, cc)}
                          </td>
                          {showDiscount ? (
                            <>
                              <td className={`${tdClass} text-right whitespace-nowrap`}>
                                {QUOTATION_DISCOUNT_TYPE_OPTIONS.find(
                                  (opt) => opt.value === p.discountType,
                                )?.label ?? "—"}
                              </td>
                              <td className={`${tdClass} text-right ${moneyClass}`}>
                                {formatRowDiscount(
                                  p.discountType,
                                  p.discountValue,
                                  cc,
                                )}
                              </td>
                            </>
                          ) : null}
                          <td
                            className={`${tdClass} text-right font-k-display font-semibold tracking-[-0.01em] text-k-ink ${moneyClass}`}
                          >
                            {formatMoney(p.lineTotal, cc)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <div className="mt-6 flex justify-end print:break-inside-avoid">
            <dl className="w-full space-y-2 text-sm sm:max-w-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-k-ink-muted">Subtotal</dt>
                <dd className={`text-k-ink-body ${moneyClass}`}>
                  {formatMoney(detail.subtotal, cc)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-k-ink-muted">IVA</dt>
                <dd className={`text-k-ink-body ${moneyClass}`}>
                  {formatMoney(detail.taxTotal, cc)}
                </dd>
              </div>
              {showDiscount ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-k-ink-muted">Descuento</dt>
                  <dd className={`text-k-ink-body ${moneyClass}`}>
                    {formatMoney(detail.discountTotal, cc)}
                  </dd>
                </div>
              ) : null}
              <div className="!mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-k-line pt-4">
                <dt className="font-k-display text-base font-semibold text-k-ink">
                  Total
                </dt>
                <dd className="font-k-display text-[1.9rem] font-bold leading-none tracking-[-0.035em] text-k-ink tabular-nums sm:text-[2.35rem]">
                  {formatMoney(detail.total, cc)}
                </dd>
              </div>
            </dl>
          </div>

          {(showNotes && detail.notes) ||
          detail.terms ||
          company?.termsQuotation ? (
            <div className="mt-8 space-y-5 rounded-[20px] bg-k-tile p-5 sm:p-6 print:break-inside-avoid print:border print:border-k-line print:bg-transparent">
              {showNotes && detail.notes ? (
                <div>
                  <h3 className={monoLabelClass}>Notas</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-k-ink-body">
                    {detail.notes}
                  </p>
                </div>
              ) : null}
              {detail.terms || company?.termsQuotation ? (
                <div>
                  <h3 className={monoLabelClass}>Términos y condiciones</h3>
                  <p className="mt-2 max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-k-ink-body">
                    {detail.terms || company?.termsQuotation}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-14 hidden grid-cols-2 gap-10 break-inside-avoid print:grid">
            <div className="pt-10">
              <div className="border-t border-k-ink-muted pt-2 text-center text-sm text-k-ink-muted">
                Firma del cliente
              </div>
            </div>
            <div className="pt-10">
              <div className="border-t border-k-ink-muted pt-2 text-center text-sm text-k-ink-muted">
                Firma del asesor
              </div>
            </div>
          </div>

          <footer className="mt-10 border-t border-k-line pt-5 text-center">
            <p className="font-k-display text-sm font-semibold text-k-ink">
              {company?.name || ""}
            </p>
            {company?.contactEmail || company?.contactPhone ? (
              <div className="mt-1 space-y-0.5 text-sm text-k-ink-muted">
                {company?.contactEmail ? (
                  <p>
                    <a
                      href={`mailto:${company.contactEmail}`}
                      className={linkClass}
                    >
                      {company.contactEmail}
                    </a>
                  </p>
                ) : null}
                {company?.contactPhone ? (
                  <p>
                    <a
                      href={telHref(company.contactPhone)}
                      className={linkClass}
                    >
                      {company.contactPhone}
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}
          </footer>
        </motion.article>

        <MadeWithKadesh />
      </motion.div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-k-line bg-k-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] print:hidden md:hidden">
        <div className="mx-auto flex max-w-[55rem] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-k-mono text-[0.66rem] uppercase tracking-[0.07em] text-k-ink-muted">
              Total
            </p>
            <p className="truncate font-k-display text-lg font-bold tracking-[-0.02em] text-k-ink tabular-nums">
              {formatMoney(detail.total, cc)}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className={roundGhostClass}
              >
                <HugeiconsIcon icon={WhatsappIcon} size={18} />
              </a>
            ) : sellerEmail ? (
              <a
                href={`mailto:${sellerEmail}`}
                aria-label="Enviar correo"
                className={roundGhostClass}
              >
                <HugeiconsIcon icon={Mail01Icon} size={18} />
              </a>
            ) : sellerPhone ? (
              <a
                href={telHref(sellerPhone)}
                aria-label="Llamar"
                className={roundGhostClass}
              >
                <HugeiconsIcon icon={CallIcon} size={18} />
              </a>
            ) : null}
            <button type="button" onClick={handlePrint} className={inkPillClass}>
              <HugeiconsIcon icon={PrinterIcon} size={17} />
              Imprimir
            </button>
          </div>
        </div>
      </div>
    </BrandScope>
  );
}
