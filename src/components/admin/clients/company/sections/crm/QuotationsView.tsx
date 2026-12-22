"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import type { IconSvgElement } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon, Edit02Icon, SentIcon } from "@hugeicons/core-free-icons";
import type { AppTone } from "kadesh/components/app-shell";
import { QuotationStatusPill } from "kadesh/components/profile/sales/quotations/QuotationStatusPill";
import { ROW_CLASS, TD_BASE_CLASS, TH_CLASS } from "../../../../analytics/analyticsStyles";
import { ADMIN_PAGE_SIZE } from "../../../../constants";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminPagination,
  AdminStatStrip,
  AdminStatTile,
  formatCredits,
  formatMoney,
  formatPersonName,
  surfaceClass,
} from "../../../../ui";
import type { AdminCompanyInsights } from "../../../clients-queries";
import {
  ADMIN_COMPANY_QUOTATIONS_QUERY,
  type AdminCompanyQuotationsResponse,
} from "../../../crm-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

export default function QuotationsView({
  companyId,
  insights,
}: {
  companyId: string;
  insights: AdminCompanyInsights | null;
}) {
  const [page, setPage] = useState(1);
  const variables = useMemo(
    () => ({
      where: { company: { id: { equals: companyId } } },
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    [companyId, page],
  );
  const { data, loading, error } = useQuery<AdminCompanyQuotationsResponse>(
    ADMIN_COMPANY_QUOTATIONS_QUERY,
    { variables, fetchPolicy: "cache-and-network" },
  );
  const rows = data?.saasQuotations ?? [];
  const total = data?.saasQuotationsCount ?? 0;
  const byStatus = new Map((insights?.quotationsByStatus ?? []).map((s) => [s.key, s]));
  // Tile tone = the status tone of QUOTATION_STATUS_TONE (draft gray, sent blue, accepted green, rejected red).
  const tile = (key: string, label: string, icon: IconSvgElement, tone: AppTone) => {
    const s = byStatus.get(key);
    return (
      <AdminStatTile
        bare
        icon={icon}
        iconTone={tone}
        label={label}
        value={formatCredits(s?.count ?? 0)}
        hint={s?.amount ? formatMoney(s.amount, "MXN") : undefined}
      />
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminStatStrip columns="grid-cols-2 lg:grid-cols-4" ariaLabel="Cotizaciones por estado">
        {tile("draft", "Borradores", Edit02Icon, "gray")}
        {tile("sent", "Enviadas", SentIcon, "blue")}
        {tile("accepted", "Aceptadas", CheckmarkCircle02Icon, "green")}
        {tile("rejected", "Rechazadas", Cancel01Icon, "red")}
      </AdminStatStrip>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={5} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin cotizaciones"
          description="Cuando el equipo cree cotizaciones, aparecen aquí con su estado y monto."
        />
      ) : (
        <>
          <div className={cn(surfaceClass, "relative overflow-x-auto")}>
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Cotización</th>
                  <th className={TH_CLASS}>Cliente</th>
                  <th className={TH_CLASS}>Estado</th>
                  <th className={cn(TH_CLASS, "text-right")}>Total</th>
                  <th className={TH_CLASS}>Fechas</th>
                  <th className={TH_CLASS}>Hizo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((q) => {
                  const owner = q.assignedSeller ?? q.createdBy;
                  const td = `${TD_BASE_CLASS} px-3 py-3 align-middle`;
                  return (
                    <tr key={q.id} className={ROW_CLASS}>
                      <td className={cn(td, "font-k-mono text-[0.8rem] font-medium text-dash-ink")}>
                        #{q.quotationNumber || "—"}
                      </td>
                      <td className={cn(td, "text-dash-ink")}>{q.lead?.businessName ?? "—"}</td>
                      <td className={td}>
                        <QuotationStatusPill status={q.status} size="sm" fallbackLabel={q.status ?? "—"} />
                      </td>
                      <td className={cn(td, "whitespace-nowrap text-right font-k-display font-semibold tabular-nums text-dash-ink")}>
                        {formatMoney(q.total, q.currency)}
                      </td>
                      <td className={cn(td, "text-xs text-dash-muted")}>
                        Creada {formatDateShort(q.createdAt, false)}
                        {q.sentAt ? <span className="block">Enviada {formatDateShort(q.sentAt, false)}</span> : null}
                        {q.acceptedAt ? (
                          <span className="block">Aceptada {formatDateShort(q.acceptedAt, false)}</span>
                        ) : null}
                      </td>
                      <td className={cn(td, "text-dash-muted")}>
                        {owner ? formatPersonName(owner.name, owner.lastName) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalCount={total}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
