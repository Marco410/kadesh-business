"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { Coins01Icon, Invoice01Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { ROW_CLASS, TD_BASE_CLASS, TH_CLASS } from "../../../../analytics/analyticsStyles";
import { HAIRLINE_LIST_CLASS, LABEL_CLASS } from "../../../clientsStyles";
import { ADMIN_PAGE_SIZE, CREDIT_LEDGER_TYPE_LABELS } from "../../../../constants";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminPagination,
  AdminProgressBar,
  AdminSectionCard,
  formatCredits,
  surfaceClass,
} from "../../../../ui";
import {
  ADMIN_COMPANY_CREDIT_PERIODS_QUERY,
  ADMIN_COMPANY_LEDGER_QUERY,
  type AdminCompanyCreditPeriodsResponse,
  type AdminCompanyLedgerResponse,
} from "../../../usage-queries";
import { monthLabel } from "../../format";
import { adminErrorText } from "kadesh/components/admin/errors";

/** Cupo y gasto por mes, y cada movimiento de créditos (altas, recargas, gasto sync/IA). */
export default function CreditsView({ companyId }: { companyId: string }) {
  const [page, setPage] = useState(1);
  const companyWhere = useMemo(
    () => ({ company: { id: { equals: companyId } } }),
    [companyId],
  );

  const periods = useQuery<AdminCompanyCreditPeriodsResponse>(
    ADMIN_COMPANY_CREDIT_PERIODS_QUERY,
    { variables: { where: companyWhere }, fetchPolicy: "cache-and-network" },
  );
  const ledger = useQuery<AdminCompanyLedgerResponse>(ADMIN_COMPANY_LEDGER_QUERY, {
    variables: {
      where: companyWhere,
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    },
    fetchPolicy: "cache-and-network",
  });

  const periodRows = periods.data?.saasCompanyCreditPeriods ?? [];
  const rows = ledger.data?.saasCompanyCreditLedgers ?? [];
  const total = ledger.data?.saasCompanyCreditLedgersCount ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <AdminSectionCard
        title="Por mes"
        description="Cupo del plan + extra, y cuánto se usó."
        icon={Coins01Icon}
        tone="orange"
      >
        {periods.error ? (
          <AdminErrorState message={adminErrorText(periods.error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
        ) : periods.loading && periodRows.length === 0 ? (
          <AdminLoadingRows rows={3} />
        ) : periodRows.length === 0 ? (
          <p className="text-sm text-dash-muted">
            Todavía no hay meses registrados. El primero se abre cuando usan o consultan créditos.
          </p>
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {periodRows.map((p) => {
              const plan = p.planAllowance ?? 0;
              const bonus = p.bonusAllowance ?? 0;
              const used = p.used ?? 0;
              return (
                <li key={p.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-k-display text-sm font-semibold capitalize tracking-[-0.01em] text-dash-ink">
                      {monthLabel(p.year, p.month)}
                    </p>
                    <p className="text-xs tabular-nums text-dash-muted">
                      {formatCredits(used)} usados de {formatCredits(plan + bonus)}
                      {bonus ? ` (${formatCredits(bonus)} extra)` : ""}
                    </p>
                  </div>
                  <div className="mt-1.5">
                    <AdminProgressBar
                      value={used}
                      max={plan + bonus}
                      label={`Créditos usados en ${monthLabel(p.year, p.month)}`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </AdminSectionCard>

      <div className="flex flex-col gap-3">
        <h3 className={cn(LABEL_CLASS, "flex items-center gap-2")}>
          <ToneIcon icon={Invoice01Icon} tone="gray" size="card" />
          Movimientos
        </h3>
        {ledger.error ? (
          <AdminErrorState message={adminErrorText(ledger.error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
        ) : ledger.loading && rows.length === 0 ? (
          <AdminLoadingRows />
        ) : rows.length === 0 ? (
          <AdminEmptyState
            title="Sin movimientos de créditos"
            description="Cuando gasten o recarguen, aparecen aquí."
          />
        ) : (
          <>
            <div className={cn(surfaceClass, "relative overflow-x-auto")}>
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr>
                    <th className={TH_CLASS}>Fecha</th>
                    <th className={TH_CLASS}>Tipo</th>
                    <th className={cn(TH_CLASS, "text-right")}>Monto</th>
                    <th className={cn(TH_CLASS, "text-right")}>Saldo</th>
                    <th className={TH_CLASS}>Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const td = `${TD_BASE_CLASS} px-3 py-3 align-middle`;
                    return (
                      <tr key={row.id} className={ROW_CLASS}>
                        <td className={cn(td, "whitespace-nowrap text-[13px] text-dash-muted")}>
                          {formatDateShort(row.createdAt, true)}
                        </td>
                        <td className={cn(td, "font-medium text-dash-ink")}>
                          {CREDIT_LEDGER_TYPE_LABELS[row.type] ?? row.type}
                        </td>
                        {/* Color layer: spend in red, top-ups and allowances in green. */}
                        <td
                          className={cn(
                            td,
                            "text-right font-k-display font-semibold tabular-nums",
                            row.amount < 0 ? "text-tint-red-fg" : "text-tint-green-fg",
                          )}
                        >
                          {row.amount > 0 ? "+" : ""}
                          {formatCredits(row.amount)}
                        </td>
                        <td className={cn(td, "text-right tabular-nums text-dash-ink")}>
                          {row.balanceAfter != null ? formatCredits(row.balanceAfter) : "—"}
                        </td>
                        <td className={cn(td, "max-w-[280px] truncate text-dash-muted")}>
                          {row.notes ?? "—"}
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
    </div>
  );
}
