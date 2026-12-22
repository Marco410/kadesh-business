"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  FileIcon,
} from "@hugeicons/core-free-icons";
import { useQuotationsList } from "./hooks";
import { formatDateShort } from "kadesh/utils/format-date";
import QuotationCreateModal from "./QuotationCreateModal";
import { Routes } from "kadesh/core/routes";
import { useRouter } from "next/navigation";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "../clientesStyles";
import {
  quotationMoneyClass,
  quotationPageButtonClass,
  quotationRowClass,
  quotationTableWrapClass,
  quotationTdClass,
  quotationThClass,
} from "./quotation-table-classes";
import { QuotationStatusPill } from "./QuotationStatusPill";
import { formatMoney } from "kadesh/utils/format-currency";
import type { SaasQuotationRow } from "./queries";
import {
  quotationFadeUp,
  quotationMotionTransition,
  quotationStagger,
} from "./motion";

export interface QuotationsListPanelProps {
  userId: string;
}

function QuotationsSkeleton() {
  return (
    <div className={quotationTableWrapClass} aria-hidden>
      <div className="hidden h-11 border-b border-dash-line bg-dash-surface-2 md:block" />
      <div className="divide-y divide-dash-line">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex h-[68px] flex-col justify-center gap-2 px-3.5 md:h-14 md:px-4">
            <div className="dash-shimmer h-3 w-full max-w-md rounded-full" />
            <div className="dash-shimmer h-2.5 w-32 rounded-full md:hidden" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Phone row: folio + client on the left, status and total on the right (like the Clientes list). */
function QuotationListItem({
  row,
  onOpen,
}: {
  row: SaasQuotationRow;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 px-3.5 py-3.5 text-left transition-colors hover:bg-dash-hover",
          FOCUS_RING_CLASS,
        )}
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold text-dash-ink">
            {row.quotationNumber}
          </span>
          <span className="mt-0.5 block truncate text-[0.84rem] text-dash-soft">
            {row.lead?.businessName ?? (
              <span className="text-dash-faint">Sin cliente</span>
            )}
          </span>
        </span>
        <QuotationStatusPill status={row.status} size="sm" className="justify-self-end" />
        <span className="font-k-mono text-[0.72rem] text-dash-muted">
          {formatDateShort(row.createdAt, false)}
          {row.validUntil
            ? ` · vence ${formatDateShort(row.validUntil, false)}`
            : ""}
        </span>
        <span className={cn(quotationMoneyClass, "text-right text-[0.95rem]")}>
          {formatMoney(row.total, row.currency ?? "MXN")}
        </span>
      </button>
    </li>
  );
}

export default function QuotationsListPanel({
  userId,
}: QuotationsListPanelProps) {
  const router = useRouter();
  const { user } = useUser();
  const reduce = useReducedMotion();
  const [createOpen, setCreateOpen] = useState(false);
  const {
    companyId,
    companyName,
    isAdminCompany,
    page,
    setPage,
    rows,
    loading,
    error,
    refetch,
    hasNextPage,
    hasPrevPage,
  } = useQuotationsList({ userId });
  const canCreateQuotation = can(
    user,
    PERMISSION_KEYS.COTIZACIONES_CREAR,
    () => true,
  );

  const handleCreated = async () => {
    setPage(1);
    await refetch();
  };

  const openRow = (id: string) => router.push(Routes.panelQuotation(id));
  const isEmpty = !loading && !error && rows.length === 0;
  const fadeUp = quotationFadeUp(reduce);

  // The one strong-orange action of the screen: in the header with rows, in the empty card without.
  const createButton = canCreateQuotation ? (
    <button
      type="button"
      onClick={() => setCreateOpen(true)}
      className={cn(ACCENT_PILL_CLASS, "h-11 pr-1 pl-[18px] text-[0.95rem]")}
    >
      Nueva cotización
      <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
        <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
      </span>
    </button>
  ) : null;

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Cotizaciones = amber). */}
          <ToneIcon icon={FileIcon} tone="amber" size="page" />
          <h2 className="font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink">
            Cotizaciones
          </h2>
        </div>
        <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>
          {companyName ?? "Tu empresa"}
          {companyId ? (
            <>
              {" · "}
              {isAdminCompany
                ? "Todas las cotizaciones de la empresa"
                : "Cotizaciones donde eres el vendedor asignado"}
            </>
          ) : null}
        </p>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-dash-muted">
          Crea propuestas con folio y total, y da seguimiento hasta que el
          cliente las acepte o rechace.
        </p>
      </div>
      {companyId && !isEmpty ? (
        <div className="flex shrink-0 items-center">{createButton}</div>
      ) : null}
    </div>
  );

  if (!companyId) {
    return (
      <div className="space-y-5">
        {header}
        <div
          role="region"
          aria-label="Cotizaciones"
          className="rounded-[20px] border border-dash-line bg-dash-surface p-6 sm:p-8"
        >
          <p className="text-sm leading-relaxed text-dash-muted">
            No hay una empresa vinculada a tu cuenta. Asóciala en tu perfil
            para crear cotizaciones.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div role="region" aria-label="Lista de cotizaciones" className="space-y-5">
      {header}

      <AnimatePresence mode="wait" initial={false}>
        {loading && rows.length === 0 ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={quotationMotionTransition(reduce)}
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Cargando cotizaciones</span>
            <QuotationsSkeleton />
          </motion.div>
        ) : error && rows.length === 0 ? (
          <motion.div
            key="error"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            transition={quotationMotionTransition(reduce)}
            className="flex flex-col items-center gap-3 rounded-[20px] border border-dash-line bg-dash-surface px-6 py-10 text-center"
          >
            <span className="grid size-10 place-items-center rounded-[13px] bg-tint-red text-tint-red-fg">
              <HugeiconsIcon icon={AlertCircleIcon} size={22} strokeWidth={1.8} />
            </span>
            <p className="text-sm font-medium text-dash-ink">
              No se pudieron cargar las cotizaciones. Intenta de nuevo.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className={cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm")}
            >
              Reintentar
            </button>
          </motion.div>
        ) : isEmpty ? (
          <motion.div
            key="empty"
            variants={quotationStagger(reduce, 0.06)}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            className="flex flex-col items-center rounded-[20px] border border-dash-line bg-dash-surface px-6 py-12 text-center sm:py-16"
          >
            <motion.span
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
            >
              <ToneIcon icon={FileIcon} tone="amber" size="page" />
            </motion.span>
            <motion.h4
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
              className="mt-4 font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink"
            >
              Aún no hay cotizaciones
            </motion.h4>
            <motion.p
              variants={fadeUp}
              transition={quotationMotionTransition(reduce)}
              className="mt-1.5 max-w-sm text-sm leading-relaxed text-dash-muted"
            >
              {isAdminCompany
                ? "Crea la primera para un cliente de la empresa. El folio, el total y el estado quedan en un solo lugar."
                : "Crea la primera para un cliente asignado a ti. El folio, el total y el estado quedan en un solo lugar."}
            </motion.p>
            {createButton ? (
              <motion.div
                variants={fadeUp}
                transition={quotationMotionTransition(reduce)}
                className="mt-5"
              >
                {createButton}
              </motion.div>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            key={`list-${page}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={quotationMotionTransition(reduce)}
            className={cn(quotationTableWrapClass, "relative")}
            aria-busy={loading}
          >
            {loading && (
              <div className="pointer-events-none absolute inset-0 z-10 bg-[color-mix(in_srgb,var(--dash-surface)_55%,transparent)]" />
            )}

            {/* <md: one compact item per quotation. */}
            <ul className="divide-y divide-dash-line md:hidden">
              {rows.map((row) => (
                <QuotationListItem
                  key={row.id}
                  row={row}
                  onOpen={() => openRow(row.id)}
                />
              ))}
            </ul>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className={quotationThClass}>Folio</th>
                    <th className={quotationThClass}>Cliente</th>
                    <th className={quotationThClass}>Fecha</th>
                    <th className={`${quotationThClass} text-right`}>Total</th>
                    <th className={quotationThClass}>Estado</th>
                    <th className={`${quotationThClass} w-12`}>
                      <span className="sr-only">Abrir</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      role="link"
                      tabIndex={0}
                      onClick={() => openRow(row.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openRow(row.id);
                        }
                      }}
                      className={cn(quotationRowClass, "group")}
                    >
                      <td className={cn(quotationTdClass, "font-semibold whitespace-nowrap text-dash-ink")}>
                        {row.quotationNumber}
                      </td>
                      <td className={quotationTdClass}>
                        <span className="block max-w-[18rem] truncate">
                          {row.lead?.businessName ?? (
                            <span className="text-dash-faint">Sin cliente</span>
                          )}
                        </span>
                      </td>
                      <td
                        className={cn(
                          quotationTdClass,
                          "font-k-mono text-[0.78rem] whitespace-nowrap text-dash-muted",
                        )}
                      >
                        {formatDateShort(row.createdAt, false)}
                      </td>
                      <td className={cn(quotationTdClass, "text-right whitespace-nowrap")}>
                        <span className={quotationMoneyClass}>
                          {formatMoney(row.total, row.currency ?? "MXN")}
                        </span>
                      </td>
                      <td className={quotationTdClass}>
                        <QuotationStatusPill status={row.status} />
                      </td>
                      <td className={cn(quotationTdClass, "text-right")}>
                        <span className="inline-grid size-8 place-items-center rounded-full text-dash-muted transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-dash-ink">
                          <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!loading ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dash-line px-3.5 py-3 text-sm text-dash-muted">
                <p className="tabular-nums">
                  Página {page}
                  {hasNextPage ? " · hay más resultados" : ""}
                </p>
                <nav className="flex items-center gap-1" aria-label="Paginación de cotizaciones">
                  <button
                    type="button"
                    disabled={!hasPrevPage || loading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className={quotationPageButtonClass}
                  >
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={!hasNextPage || loading}
                    onClick={() => setPage((p) => p + 1)}
                    className={quotationPageButtonClass}
                  >
                    Siguiente
                    <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                  </button>
                </nav>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      <QuotationCreateModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={handleCreated}
        companyId={companyId}
        userId={userId}
      />
    </div>
  );
}
