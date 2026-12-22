"use client";

import { useEffect, useRef, useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowLeft01Icon,
  Building03Icon,
  Copy01Icon,
  Delete02Icon,
  Edit01Icon,
  FileIcon,
  LeftToRightListBulletIcon,
  Note01Icon,
  Pdf01Icon,
  Tick02Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { useParams } from "next/navigation";
import {
  SAAS_QUOTATION_DETAIL_QUERY,
  UPDATE_SAAS_QUOTATION_MUTATION,
  type SaasQuotationDetailResponse,
  type SaasQuotationDetailVariables,
  type SaasQuotationProductRow,
  type UpdateSaasQuotationResponse,
  type UpdateSaasQuotationVariables,
} from "./queries";
import QuotationProductFormModal from "./QuotationProductFormModal";
import {
  quotationCheckboxClass,
  quotationIconButtonClass,
  quotationIconButtonDangerClass,
  quotationInkPillClass,
  quotationMoneyClass,
  quotationTdClass,
  quotationThClass,
} from "./quotation-table-classes";
import { QuotationStatusPill } from "./QuotationStatusPill";
import {
  ClientLeadAutocomplete,
  ClientProjectAutocomplete,
  ConfirmModal,
  DatePickerField,
} from "kadesh/components/shared";
import {
  PLAN_FEATURE_KEYS,
  QUOTATION_CURRENCY_OPTIONS,
  QUOTATION_DISCOUNT_TYPE_OPTIONS,
  QUOTATION_STATUS_OPTIONS,
} from "kadesh/constants/constans";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { hasPlanFeature } from "../helpers/plan-features";
import { useSubscription } from "../SubscriptionContext";
import FeatureLockedSection from "../FeatureLockedSection";
import { useDeleteSaasQuotationProduct } from "./hooks";
import { formatMoney } from "kadesh/utils/format-currency";
import { formatDateShort } from "kadesh/utils/format-date";
import { buildPublicQuotationSlug } from "kadesh/utils/quotation-public-link";
import { exportQuotationPdf } from "kadesh/utils/export-quotation-pdf";
import { Routes } from "kadesh/core/routes";
import { DashAvatar, ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "../clientesStyles";
import {
  CARD_CLASS,
  CARD_TITLE_CLASS,
  FORM_LABEL_CLASS,
  INPUT_CLASS,
} from "../detail_lead/detailLeadStyles";
import {
  quotationFadeUp,
  quotationMotionTransition,
  quotationStagger,
} from "./motion";
import { friendlyErrorText } from "kadesh/utils/errorText";

const inputClassName = `${INPUT_CLASS} min-h-11 sm:min-h-10`;
const labelClassName = FORM_LABEL_CLASS;
/** Secondary header actions (copy link, client view, PDF): ghost pills. */
const secondaryBtnClass = cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm");

function toDateOnly(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** ISO 8601 full-date (`YYYY-MM-DD`) para escalares GraphQL tipo CalendarDay. */
function fromDateOnlyToCalendarDay(val: string): string | null {
  const t = val.trim();
  if (!t) return null;
  const dayPart = t.includes("T") ? t.slice(0, 10) : t;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayPart)) return null;
  const [y, m, d] = dayPart.split("-").map((x) => Number(x));
  if (!y || !m || !d) return null;
  const parsed = new Date(y, m - 1, d);
  if (Number.isNaN(parsed.getTime())) return null;
  return dayPart;
}

/** `YYYY-MM-DDTHH:mm` (hora local) desde un valor ISO/DateTime del servidor. */
function isoLikeToLocalDateTimeMinute(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO 8601 completo (UTC) para escalares GraphQL DateTime; vacío → `null`. */
function localDateTimeMinuteToDateTimeIso(val: string): string | null {
  const raw = val.trim();
  if (!raw) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00` : raw;
  const m = normalized.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const day = Number(m[3]);
  const h = Number(m[4]);
  const mi = Number(m[5]);
  const dt = new Date(y, mo - 1, day, h, mi, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString();
}

function relPatch(
  current: string,
  initial: string,
  field: "lead" | "assignedSeller" | "project",
): Record<string, unknown> | undefined {
  const c = current.trim();
  const i = initial.trim();
  if (c === i) return undefined;
  if (c) return { [field]: { connect: { id: c } } };
  if (i) return { [field]: { disconnect: true } };
  return undefined;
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

/** Card of the detail: surface, 20px radius, mono title with a 22px tone tile (color layer). */
function SectionCard({
  title,
  icon,
  tone,
  action,
  className,
  bodyClassName,
  children,
}: {
  title: React.ReactNode;
  icon: IconSvgElement;
  tone: AppTone;
  action?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(CARD_CLASS, className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <h2 className={cn(CARD_TITLE_CLASS, "flex items-center gap-2")}>
          <ToneIcon icon={icon} tone={tone} size="card" />
          {title}
        </h2>
        {action}
      </div>
      {/* `cn` does not merge classes: a custom body class replaces the default padding. */}
      <div className={bodyClassName ?? "px-4 pt-4 pb-5 sm:px-5"}>{children}</div>
    </section>
  );
}

function DetailMessage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center">
      <ToneIcon icon={FileIcon} tone="amber" size="page" />
      <h1 className="mt-4 font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-dash-muted">
        {children}
      </p>
      <Link
        href={`${Routes.panel}?tab=cotizaciones`}
        className={cn(GHOST_PILL_CLASS, "mt-5 h-10 px-4 text-sm")}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
        Volver a cotizaciones
      </Link>
    </div>
  );
}

export default function QuotationDetail() {
  const params = useParams<{ id?: string }>();
  const quotationId = params?.id ?? null;
  const { user } = useUser();
  const userId = user?.id ?? "";
  const skipHydrationRef = useRef(false);
  const reduce = useReducedMotion();
  const fadeUp = quotationFadeUp(reduce);

  const [quotationNumber, setQuotationNumber] = useState("");
  const [status, setStatus] = useState("");
  const [currency, setCurrency] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [sentAt, setSentAt] = useState("");
  const [acceptedAt, setAcceptedAt] = useState("");
  const [showDiscount, setShowDiscount] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [leadId, setLeadId] = useState("");
  const [assignedSellerId, setAssignedSellerId] = useState("");
  const [projectId, setProjectId] = useState("");

  const [initialLeadId, setInitialLeadId] = useState("");
  const [initialSellerId, setInitialSellerId] = useState("");
  const [initialProjectId, setInitialProjectId] = useState("");

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productModalMode, setProductModalMode] = useState<"create" | "edit">(
    "create",
  );
  const [editingProduct, setEditingProduct] =
    useState<SaasQuotationProductRow | null>(null);
  const [productPendingDelete, setProductPendingDelete] =
    useState<SaasQuotationProductRow | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const { data, loading, error, refetch } = useQuery<
    SaasQuotationDetailResponse,
    SaasQuotationDetailVariables
  >(SAAS_QUOTATION_DETAIL_QUERY, {
    skip: !quotationId,
    variables: quotationId ? { where: { id: quotationId } } : undefined,
    fetchPolicy: "network-only",
  });

  const detail = data?.saasQuotation;

  useEffect(() => {
    skipHydrationRef.current = false;
  }, [quotationId]);

  useEffect(() => {
    if (!quotationId) return;
    if (!detail || detail.id !== quotationId) return;
    if (skipHydrationRef.current) return;
    skipHydrationRef.current = true;

    setQuotationNumber(detail.quotationNumber ?? "");
    setStatus(detail.status ?? "");
    setCurrency(detail.currency ?? "");
    setNotes(detail.notes ?? "");
    setTerms(detail.terms ?? detail.company?.termsQuotation ?? "");
    setShowDiscount(Boolean(detail.showDiscount));
    setShowNotes(detail.showNotes ?? true);
    setValidUntil(toDateOnly(detail.validUntil));

    const lid = detail.lead?.id ?? "";
    const sid = detail.assignedSeller?.id ?? "";
    const pid = detail.project?.id ?? "";
    setLeadId(lid);
    setAssignedSellerId(sid);
    setProjectId(pid);
    setInitialLeadId(lid);
    setInitialSellerId(sid);
    setInitialProjectId(pid);
  }, [quotationId, detail]);

  /** Fuera del “hydrate once”: tras refetch/mutación el servidor puede traer sentAt/acceptedAt nuevos. */
  useApplyOnKeyChange(
    [
      quotationId,
      detail?.id,
      detail?.sentAt,
      detail?.acceptedAt,
      detail?.updatedAt,
    ].join("\0"),
    () => {
      if (!quotationId || !detail || detail.id !== quotationId) return;
      setSentAt(isoLikeToLocalDateTimeMinute(detail.sentAt));
      setAcceptedAt(isoLikeToLocalDateTimeMinute(detail.acceptedAt));
    },
  );

  const [updateQuotation, { loading: savingQuotation }] = useMutation<
    UpdateSaasQuotationResponse,
    UpdateSaasQuotationVariables
  >(UPDATE_SAAS_QUOTATION_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Cotización actualizada." });
      void refetch();
    },
    onError: (err) => {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo guardar la cotización."),
      });
    },
  });

  const { deleteQuotationProduct, loading: deletingProduct } =
    useDeleteSaasQuotationProduct();

  const { subscription } = useSubscription();

  const hasQuotationsFeature = hasPlanFeature(
    subscription?.planFeatures ?? null,
    PLAN_FEATURE_KEYS.QUOTATIONS,
  );
  const canEditQuotation = can(
    user,
    PERMISSION_KEYS.COTIZACIONES_EDITAR,
    () => true,
  );

  function handleSaveQuotation(e?: React.FormEvent) {
    e?.preventDefault();
    if (!canEditQuotation || !quotationId) return;

    const payload: Record<string, unknown> = {
      quotationNumber: quotationNumber.trim(),
      status: status.trim() || null,
      currency: currency.trim() || null,
      exchangeRate: 1,
      notes: notes.trim() || null,
      terms: terms.trim() || null,
      showDiscount: Boolean(showDiscount),
      showNotes: Boolean(showNotes),
      validUntil: fromDateOnlyToCalendarDay(validUntil),
      sentAt: localDateTimeMinuteToDateTimeIso(sentAt),
      acceptedAt: localDateTimeMinuteToDateTimeIso(acceptedAt),
    };

    const lp = relPatch(leadId, initialLeadId, "lead");
    const sp = relPatch(assignedSellerId, initialSellerId, "assignedSeller");
    const pp = relPatch(projectId, initialProjectId, "project");
    if (lp) Object.assign(payload, lp);
    if (sp) Object.assign(payload, sp);
    if (pp) Object.assign(payload, pp);

    void updateQuotation({
      variables: {
        where: { id: quotationId },
        data: payload,
      },
    });
  }

  function openCreateProduct() {
    if (!canEditQuotation) return;
    setProductModalMode("create");
    setEditingProduct(null);
    setProductModalOpen(true);
  }

  function openEditProduct(row: SaasQuotationProductRow) {
    if (!canEditQuotation) return;
    setProductModalMode("edit");
    setEditingProduct(row);
    setProductModalOpen(true);
  }

  function openDeleteProductConfirm(row: SaasQuotationProductRow) {
    if (!canEditQuotation) return;
    setProductPendingDelete(row);
  }

  function handleCloseDeleteConfirm() {
    if (!deletingProduct) setProductPendingDelete(null);
  }

  function handleConfirmDeleteProduct() {
    if (!productPendingDelete) return;
    deleteQuotationProduct(productPendingDelete.id, {
      quotationDetailId: quotationId,
      onCompleted: () => setProductPendingDelete(null),
    });
  }

  function getPublicQuotationUrl(): string | null {
    const id = detail?.id?.trim();
    const folio = detail?.quotationNumber?.trim();
    if (!id || !folio) {
      return null;
    }
    const slug = buildPublicQuotationSlug(folio, id);
    const path = Routes.publicQuotation(slug);
    return `${window.location.origin}${path}`;
  }

  function handleCopyPublicLink() {
    const url = getPublicQuotationUrl();
    if (!url) {
      sileo.error({ title: "No se pudo generar el enlace público." });
      return;
    }
    void navigator.clipboard
      .writeText(url)
      .then(() => {
        sileo.success({ title: "Enlace público copiado." });
      })
      .catch(() => {
        sileo.info({ title: url });
      });
  }

  function handleOpenPublic() {
    const url = getPublicQuotationUrl();
    if (!url) {
      sileo.error({ title: "No se pudo abrir el enlace público." });
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleExportPublicPdf() {
    if (!detail) {
      sileo.error({ title: "No se pudo generar el PDF." });
      return;
    }
    try {
      setExportingPdf(true);
      await exportQuotationPdf(detail);
    } catch (err) {
      const message =
        friendlyErrorText(err, "No se pudo generar el PDF.");
      sileo.error({ title: message });
    } finally {
      setExportingPdf(false);
    }
  }

  const cc = detail?.currency?.trim() || "MXN";
  const products = detail?.quotationProducts ?? [];

  if (!quotationId) {
    return (
      <DetailMessage title="Falta la cotización">
        Vuelve a la lista e ábrela de nuevo.
      </DetailMessage>
    );
  }

  if (!hasQuotationsFeature) {
    return <FeatureLockedSection sectionName="Cotizaciones" />;
  }

  // The one strong-orange action of this screen is «Guardar» (split pill, ink circle).
  const saveButton = canEditQuotation ? (
    <button
      type="submit"
      form="quotation-detail-form"
      disabled={savingQuotation || !detail}
      className={cn(ACCENT_PILL_CLASS, "h-11 pr-1 pl-[18px] text-[0.95rem]")}
    >
      {savingQuotation ? "Guardando…" : "Guardar"}
      <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
        <HugeiconsIcon icon={Tick02Icon} size={17} strokeWidth={2} />
      </span>
    </button>
  ) : null;

  const sellerName = detail?.assignedSeller
    ? [detail.assignedSeller.name, detail.assignedSeller.lastName]
        .filter(Boolean)
        .join(" ")
        .trim()
    : "";

  const totals = detail
    ? [
        { label: "Subtotal", value: detail.subtotal },
        { label: "Descuento", value: detail.discountTotal },
        { label: "IVA", value: detail.taxTotal },
        { label: "Total", value: detail.total, strong: true },
      ]
    : [];

  return (
    <>
      <motion.div
        className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 pb-28 sm:px-6 sm:pb-10 lg:px-8"
        variants={quotationStagger(reduce)}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={fadeUp}
          transition={quotationMotionTransition(reduce)}
        >
          <Link
            href={`${Routes.panel}?tab=cotizaciones`}
            className={`inline-flex min-h-11 items-center gap-1 rounded-sm text-sm text-dash-muted transition-colors hover:text-dash-ink sm:min-h-0 ${FOCUS_RING_CLASS}`}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden="true" />
            Cotizaciones
          </Link>
        </motion.div>

        {loading && !detail ? (
          <div className="space-y-4" aria-busy="true">
            <span className="sr-only">Cargando cotización</span>
            <div className="flex items-center gap-3">
              <div className="dash-shimmer size-12 rounded-[15px]" />
              <div className="dash-shimmer h-10 w-56 rounded-xl" />
            </div>
            <div className="h-28 rounded-[20px] border border-dash-line bg-dash-surface" />
            <div className="h-64 rounded-[20px] border border-dash-line bg-dash-surface" />
          </div>
        ) : error ? (
          <DetailMessage title="No se pudo cargar">
            {friendlyErrorText(error, "Intenta de nuevo en un momento.")}
          </DetailMessage>
        ) : !detail ? (
          <DetailMessage title="No se encontró la cotización">
            Puede que la hayan eliminado o que el enlace ya no sea válido.
          </DetailMessage>
        ) : (
          <>
            <motion.header
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
              className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
            >
              <div className="min-w-0 max-w-full">
                <div className="flex items-center gap-3 sm:gap-3.5">
                  {/* Color layer: section tone and icon = the sidebar's (Cotizaciones = amber). */}
                  <ToneIcon icon={FileIcon} tone="amber" size="page" />
                  <h1 className="min-w-0 font-k-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.028em] break-words text-dash-ink">
                    {detail.quotationNumber}
                  </h1>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <QuotationStatusPill status={status} fallbackLabel="Sin estado" />
                  {detail.lead?.businessName || detail.project?.name ? (
                    <p className={cn(META_CLASS, "flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem]")}>
                      {[detail.lead?.businessName, detail.project?.name]
                        .filter((part): part is string => Boolean(part))
                        .map((part, index) => (
                          <span
                            key={`${index}-${part}`}
                            className={index > 0 ? "before:mr-1.5 before:content-['·']" : undefined}
                          >
                            {part}
                          </span>
                        ))}
                    </p>
                  ) : null}
                </div>
                {sellerName ? (
                  <p className="mt-3 inline-flex items-center gap-2 text-sm text-dash-soft">
                    <DashAvatar
                      name={sellerName}
                      tone="person"
                      toneKey={detail.assignedSeller?.id}
                      size="sm"
                    />
                    {sellerName}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPublicLink}
                  className={secondaryBtnClass}
                >
                  <HugeiconsIcon icon={Copy01Icon} size={16} />
                  Copiar enlace
                </button>
                <button
                  type="button"
                  onClick={handleOpenPublic}
                  className={secondaryBtnClass}
                >
                  <HugeiconsIcon icon={ViewIcon} size={16} />
                  Ver como cliente
                </button>
                <button
                  type="button"
                  onClick={handleExportPublicPdf}
                  disabled={exportingPdf}
                  className={secondaryBtnClass}
                >
                  <HugeiconsIcon icon={Pdf01Icon} size={16} />
                  {exportingPdf ? "Generando…" : "PDF"}
                </button>
                <span className="hidden sm:inline-flex">{saveButton}</span>
              </div>
            </motion.header>

            {/* Totals strip: mono labels, Inter Tight numerals (like the Clientes stats strip). */}
            <motion.dl
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
              className="overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface md:grid md:grid-cols-4"
            >
              {/* Phones: one row per amount (label left, value right). From md: four stacked cells. */}
              {totals.map((cell, index) => (
                <div
                  key={cell.label}
                  className={cn(
                    "flex min-w-0 items-baseline justify-between gap-3 px-4 py-3 md:block md:px-[18px] md:py-4",
                    index < totals.length - 1 &&
                      "border-b border-dash-line md:border-r md:border-b-0",
                    cell.strong && "bg-tint-amber",
                  )}
                >
                  <dt
                    className={cn(
                      "font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em]",
                      cell.strong ? "text-tint-amber-fg" : "text-dash-muted",
                    )}
                  >
                    {cell.label}
                  </dt>
                  <dd
                    className={cn(
                      "truncate font-k-display font-bold leading-none tracking-[-0.035em] tabular-nums text-dash-ink md:mt-2",
                      cell.strong
                        ? "text-[1.5rem] md:text-[1.35rem] xl:text-[1.6rem]"
                        : "text-[1.05rem] md:text-[1.2rem] xl:text-[1.4rem]",
                    )}
                  >
                    {formatMoney(cell.value, cc)}
                  </dd>
                </div>
              ))}
            </motion.dl>

            <motion.form
              id="quotation-detail-form"
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
              onSubmit={handleSaveQuotation}
              className="min-w-0"
            >
              <fieldset
                disabled={!canEditQuotation}
                className="m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 disabled:opacity-90 lg:grid-cols-2"
              >
                <SectionCard title="Cotización" icon={FileIcon} tone="amber">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="qd-number" className={labelClassName}>
                        Folio
                      </label>
                      <input
                        id="qd-number"
                        type="text"
                        readOnly
                        value={quotationNumber}
                        className={`${inputClassName} cursor-default opacity-80`}
                      />
                    </div>
                    <div>
                      <label htmlFor="qd-status" className={labelClassName}>
                        Estado
                      </label>
                      <select
                        id="qd-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className={inputClassName}
                      >
                        <option value="">—</option>
                        {QUOTATION_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qd-currency" className={labelClassName}>
                        Moneda
                      </label>
                      <select
                        id="qd-currency"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className={inputClassName}
                      >
                        <option value="">—</option>
                        {currency.trim() &&
                        !QUOTATION_CURRENCY_OPTIONS.some(
                          (opt) => opt.value === currency.trim(),
                        ) ? (
                          <option value={currency.trim()}>
                            {currency.trim()} (actual)
                          </option>
                        ) : null}
                        {QUOTATION_CURRENCY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qd-valid" className={labelClassName}>
                        Válida hasta
                      </label>
                      <DatePickerField
                        id="qd-valid"
                        ariaLabel="Válida hasta"
                        value={validUntil}
                        onChange={setValidUntil}
                        granularity="day"
                      />
                    </div>
                    {sentAt ? (
                      <div>
                        <p className={`${META_CLASS} mb-1`}>Enviada</p>
                        <p className="font-k-mono text-[0.82rem] text-dash-ink">
                          {formatDateShort(sentAt)}
                        </p>
                      </div>
                    ) : null}
                    {acceptedAt ? (
                      <div>
                        <p className={`${META_CLASS} mb-1`}>Aceptada</p>
                        <p className="font-k-mono text-[0.82rem] text-dash-ink">
                          {formatDateShort(acceptedAt)}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </SectionCard>

                <SectionCard title="Cliente" icon={Building03Icon} tone="blue">
                  <div className="grid grid-cols-1 gap-4">
                    <ClientLeadAutocomplete
                      id="qd-lead"
                      userId={userId}
                      enabled
                      selectedLeadId={leadId || null}
                      onSelectedLeadIdChange={(id) => setLeadId(id ?? "")}
                      placeholder="Buscar cliente por nombre"
                      required
                    />
                    {leadId ? (
                      <ClientProjectAutocomplete
                        id="qd-project"
                        userId={userId}
                        leadId={leadId || null}
                        enabled
                        selectedProjectId={projectId || null}
                        onSelectedProjectIdChange={(id) =>
                          setProjectId(id ?? "")
                        }
                        placeholder="Buscar proyecto por nombre"
                      />
                    ) : null}
                  </div>
                </SectionCard>

                <SectionCard
                  title="Notas y términos"
                  icon={Note01Icon}
                  tone="gray"
                  className="lg:col-span-2"
                >
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:gap-8">
                      <label
                        htmlFor="qd-show-discount"
                        className="inline-flex min-h-11 items-center gap-2.5 text-sm text-dash-soft sm:min-h-9"
                      >
                        <input
                          id="qd-show-discount"
                          type="checkbox"
                          checked={showDiscount}
                          onChange={(e) => setShowDiscount(e.target.checked)}
                          className={quotationCheckboxClass}
                        />
                        Mostrar descuento al cliente
                      </label>
                      <label
                        htmlFor="qd-show-notes"
                        className="inline-flex min-h-11 items-center gap-2.5 text-sm text-dash-soft sm:min-h-9"
                      >
                        <input
                          id="qd-show-notes"
                          type="checkbox"
                          checked={showNotes}
                          onChange={(e) => setShowNotes(e.target.checked)}
                          className={quotationCheckboxClass}
                        />
                        Mostrar notas al cliente
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <div>
                        <label htmlFor="qd-notes" className={labelClassName}>
                          Notas
                        </label>
                        <textarea
                          id="qd-notes"
                          rows={5}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className={`${inputClassName} resize-y`}
                        />
                      </div>
                      <div>
                        <label htmlFor="qd-terms" className={labelClassName}>
                          Términos
                        </label>
                        <textarea
                          id="qd-terms"
                          rows={5}
                          value={terms}
                          onChange={(e) => setTerms(e.target.value)}
                          className={`${inputClassName} resize-y`}
                        />
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </fieldset>
            </motion.form>

            <motion.div
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
            >
              <SectionCard
                title={
                  <>
                    Conceptos
                    <span className="tabular-nums text-dash-faint">
                      {products.length}
                    </span>
                  </>
                }
                icon={LeftToRightListBulletIcon}
                tone="amber"
                bodyClassName={products.length === 0 ? undefined : "pt-4"}
                action={
                  canEditQuotation && products.length > 0 ? (
                    <button
                      type="button"
                      onClick={openCreateProduct}
                      className={quotationInkPillClass}
                    >
                      <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
                      Agregar línea
                    </button>
                  ) : null
                }
              >
                {products.length === 0 ? (
                  <div className="flex flex-col items-center px-4 py-8 text-center">
                    <p className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
                      Aún no hay conceptos
                    </p>
                    <p className="mt-1 max-w-sm text-sm text-dash-muted">
                      Agrega productos o servicios. El total de la cotización
                      se calcula con estas líneas.
                    </p>
                    {canEditQuotation ? (
                      <button
                        type="button"
                        onClick={openCreateProduct}
                        className={cn(quotationInkPillClass, "mt-4")}
                      >
                        <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
                        Agregar línea
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <>
                    {/* <md: one item per line. */}
                    <ul className="divide-y divide-dash-line border-t border-dash-line md:hidden">
                      {products.map((row) => (
                        <li key={row.id} className="px-4 py-3.5">
                          <p className="font-medium text-dash-ink">
                            {row.description ?? "—"}
                          </p>
                          <p className="mt-1 font-k-mono text-[0.74rem] text-dash-muted">
                            {row.quantity ?? "—"} ×{" "}
                            {formatMoney(row.unitPrice, cc)}
                            {row.taxRate != null ? ` · IVA ${row.taxRate}%` : ""}
                            {showDiscount &&
                            row.discountType &&
                            row.discountType !== "none"
                              ? ` · desc. ${formatRowDiscount(row.discountType, row.discountValue, cc)}`
                              : ""}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <p className={cn(quotationMoneyClass, "text-base")}>
                              {formatMoney(row.lineTotal, cc)}
                            </p>
                            {canEditQuotation ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(row)}
                                  disabled={deletingProduct}
                                  className={quotationIconButtonClass}
                                  aria-label="Editar concepto"
                                >
                                  <HugeiconsIcon icon={Edit01Icon} size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openDeleteProductConfirm(row)}
                                  disabled={deletingProduct}
                                  className={quotationIconButtonDangerClass}
                                  aria-label="Eliminar concepto"
                                >
                                  <HugeiconsIcon icon={Delete02Icon} size={16} />
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="hidden max-h-[680px] overflow-auto md:block">
                      <table className="w-full min-w-[720px] border-collapse text-sm">
                        <thead className="sticky top-0 z-[1]">
                          <tr>
                            <th className={cn(quotationThClass, "pl-5 border-t")}>Descripción</th>
                            <th className={cn(quotationThClass, "border-t text-right")}>
                              P. unit.
                            </th>
                            <th className={cn(quotationThClass, "border-t text-right")}>
                              Cant.
                            </th>
                            <th className={cn(quotationThClass, "border-t text-right")}>
                              IVA %
                            </th>
                            {showDiscount ? (
                              <>
                                <th className={cn(quotationThClass, "border-t text-right")}>
                                  Tipo desc.
                                </th>
                                <th className={cn(quotationThClass, "border-t text-right")}>
                                  Descuento
                                </th>
                              </>
                            ) : null}
                            <th className={cn(quotationThClass, "border-t text-right")}>
                              Subtotal
                            </th>
                            <th className={cn(quotationThClass, "border-t text-right")}>
                              Total
                            </th>
                            <th className={cn(quotationThClass, "border-t w-28 pr-5 text-right")}>
                              <span className="sr-only">Acciones</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((row) => (
                            <tr
                              key={row.id}
                              className="text-dash-soft transition-colors hover:bg-dash-hover [&:last-child>td]:border-b-0"
                            >
                              <td className={cn(quotationTdClass, "max-w-[300px] min-w-[200px] pl-5 text-dash-ink")}>
                                <span className="line-clamp-2">
                                  {row.description ?? "—"}
                                </span>
                              </td>
                              <td className={cn(quotationTdClass, "text-right whitespace-nowrap tabular-nums")}>
                                {formatMoney(row.unitPrice, cc)}
                              </td>
                              <td className={cn(quotationTdClass, "text-right tabular-nums")}>
                                {row.quantity ?? "—"}
                              </td>
                              <td className={cn(quotationTdClass, "text-right tabular-nums")}>
                                {row.taxRate ?? "—"}
                              </td>
                              {showDiscount ? (
                                <>
                                  <td className={cn(quotationTdClass, "text-right whitespace-nowrap")}>
                                    {QUOTATION_DISCOUNT_TYPE_OPTIONS.find(
                                      (opt) => opt.value === row.discountType,
                                    )?.label ?? "—"}
                                  </td>
                                  <td className={cn(quotationTdClass, "text-right whitespace-nowrap tabular-nums")}>
                                    {formatRowDiscount(
                                      row.discountType,
                                      row.discountValue,
                                      cc,
                                    )}
                                  </td>
                                </>
                              ) : null}
                              <td className={cn(quotationTdClass, "text-right whitespace-nowrap tabular-nums")}>
                                {formatMoney(row.lineSubtotal, cc)}
                              </td>
                              <td className={cn(quotationTdClass, "text-right whitespace-nowrap")}>
                                <span className={quotationMoneyClass}>
                                  {formatMoney(row.lineTotal, cc)}
                                </span>
                              </td>
                              <td className={cn(quotationTdClass, "pr-5 text-right")}>
                                {canEditQuotation ? (
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditProduct(row)}
                                      disabled={deletingProduct}
                                      className={quotationIconButtonClass}
                                      aria-label="Editar concepto"
                                    >
                                      <HugeiconsIcon icon={Edit01Icon} size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openDeleteProductConfirm(row)
                                      }
                                      disabled={deletingProduct}
                                      className={quotationIconButtonDangerClass}
                                      aria-label="Eliminar concepto"
                                    >
                                      <HugeiconsIcon icon={Delete02Icon} size={14} />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="sr-only">Sin acciones</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </SectionCard>
            </motion.div>
          </>
        )}
      </motion.div>

      {detail && canEditQuotation ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-dash-line bg-dash-surface px-4 py-3 sm:hidden">
          <button
            type="submit"
            form="quotation-detail-form"
            disabled={savingQuotation}
            className={cn(ACCENT_PILL_CLASS, "h-12 w-full justify-between pr-1.5 pl-5 text-[0.95rem]")}
          >
            {savingQuotation ? "Guardando…" : "Guardar cotización"}
            <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
              <HugeiconsIcon icon={Tick02Icon} size={17} strokeWidth={2} />
            </span>
          </button>
        </div>
      ) : null}

      <QuotationProductFormModal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        onSuccess={() => void refetch()}
        mode={productModalMode}
        product={editingProduct}
        presetQuotationId={productModalMode === "create" ? quotationId : null}
      />

      <ConfirmModal
        isOpen={!!productPendingDelete}
        onClose={handleCloseDeleteConfirm}
        onConfirm={handleConfirmDeleteProduct}
        title="Eliminar concepto"
        message={
          productPendingDelete
            ? `¿Eliminar «${
                productPendingDelete.description?.trim() || "este concepto"
              }»? Esta acción no se puede deshacer.`
            : ""
        }
        confirmText="Eliminar"
        cancelText="Cancelar"
        isLoading={deletingProduct}
        confirmButtonColor="red"
      />
    </>
  );
}
