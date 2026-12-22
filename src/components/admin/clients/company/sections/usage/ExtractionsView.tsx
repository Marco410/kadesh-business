"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { Database01Icon, MapsSearchIcon, PercentCircleIcon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { TD_BASE_CLASS, TH_CLASS } from "../../../../analytics/analyticsStyles";
import { ADMIN_PAGE_SIZE, SYNC_STATUS_FILTERS, type SyncStatusFilter } from "../../../../constants";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminStatStrip,
  AdminStatTile,
  AdminStatusBadge,
  formatCredits,
  formatPersonName,
  surfaceClass,
} from "../../../../ui";
import type { AdminCompanyInsights } from "../../../clients-queries";
import { ADMIN_SYNC_LOGS_QUERY, type AdminSyncLogsResponse } from "../../../usage-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

function zoneLabel(row: { lat: number | null; lng: number | null; radius: number | null }) {
  if (row.lat == null || row.lng == null) return "—";
  const coords = `${row.lat.toFixed(3)}, ${row.lng.toFixed(3)}`;
  return row.radius != null ? `${coords} · ${row.radius} km` : coords;
}

/** Cada corrida de Extracción B2B (Google Maps o INEGI) de esta empresa. */
export default function ExtractionsView({
  companyId,
  insights,
}: {
  companyId: string;
  insights: AdminCompanyInsights | null;
}) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<SyncStatusFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const where = useMemo(() => {
    const base = { company: { id: { equals: companyId } } };
    if (status === "failed") return { AND: [base, { success: { equals: false } }] };
    if (status === "ok") return { AND: [base, { success: { equals: true } }] };
    return base;
  }, [companyId, status]);

  const { data, loading, error } = useQuery<AdminSyncLogsResponse>(ADMIN_SYNC_LOGS_QUERY, {
    variables: { where, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE },
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.techLeadSyncLogs ?? [];
  const total = data?.techLeadSyncLogsCount ?? 0;
  const extraction = insights?.extraction;
  const leadsTotal = (extraction?.created ?? 0) + (extraction?.alreadyInDb ?? 0);
  const reusedPct = leadsTotal > 0 ? Math.round(((extraction?.alreadyInDb ?? 0) / leadsTotal) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      {extraction ? (
        <AdminStatStrip columns="grid-cols-2 lg:grid-cols-4" ariaLabel="Extracciones">
          <AdminStatTile
            bare
            icon={MapsSearchIcon}
            iconTone="orange"
            label={`Extracciones (${insights?.days ?? 30} días)`}
            value={formatCredits(extraction.runs)}
            hint={extraction.failed ? `${extraction.failed} con error` : "Sin errores"}
            tone={extraction.failed ? "warning" : "default"}
          />
          <AdminStatTile
            bare
            icon={UserAdd01Icon}
            iconTone="blue"
            label="Leads nuevos"
            value={formatCredits(extraction.created)}
            hint="Se buscaron en Google o INEGI"
          />
          <AdminStatTile
            bare
            icon={Database01Icon}
            iconTone="teal"
            label="Desde la base"
            value={formatCredits(extraction.alreadyInDb)}
            hint="Ya existían: sin pagar API"
            tone={extraction.alreadyInDb ? "success" : "default"}
          />
          <AdminStatTile
            bare
            icon={PercentCircleIcon}
            iconTone="green"
            label="Ahorro"
            value={leadsTotal ? `${reusedPct}%` : "—"}
            hint="de los leads salieron de la base"
          />
        </AdminStatStrip>
      ) : null}
      <AdminFilterChips
        label="Estado"
        options={[...SYNC_STATUS_FILTERS]}
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />
      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin extracciones con ese filtro"
          description="Cada corrida de Extracción B2B queda registrada aquí."
        />
      ) : (
        <>
          <div className={cn(surfaceClass, "relative overflow-x-auto")}>
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Fecha</th>
                  <th className={TH_CLASS}>Estado</th>
                  <th className={TH_CLASS}>Persona</th>
                  <th className={TH_CLASS}>Categoría</th>
                  <th className={TH_CLASS}>Zona</th>
                  <th className={cn(TH_CLASS, "text-right")}>Nuevos</th>
                  <th className={cn(TH_CLASS, "text-right")}>Desde la base</th>
                  <th className={TH_CLASS}>Cupo</th>
                  <th className={TH_CLASS}>Mensaje</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const expanded = expandedId === row.id;
                  const td = `${TD_BASE_CLASS} px-3 py-3 align-middle`;
                  return (
                    // Failed runs keep a faint red wash so they stand out in a long list.
                    <tr key={row.id} className={cn("[&:last-child>td]:border-b-0", row.success ? null : "bg-tint-red/40")}>
                      <td className={cn(td, "whitespace-nowrap text-[13px] text-dash-muted")}>
                        {formatDateShort(row.createdAt, true)}
                      </td>
                      <td className={td}>
                        <AdminStatusBadge label={row.success ? "OK" : "Falló"} tone={row.success ? "ok" : "danger"} />
                      </td>
                      <td className={cn(td, "text-dash-ink")}>
                        {row.user ? formatPersonName(row.user.name, row.user.lastName) : "—"}
                      </td>
                      <td className={cn(td, "text-dash-muted")}>{row.category || "—"}</td>
                      <td className={cn(td, "whitespace-nowrap font-k-mono text-[0.72rem] text-dash-muted")}>
                        {zoneLabel(row)}
                      </td>
                      <td className={cn(td, "text-right font-k-display font-semibold tabular-nums text-dash-ink")}>
                        {row.created ?? 0}
                      </td>
                      <td className={cn(td, "text-right font-k-display font-semibold tabular-nums text-dash-ink")}>
                        {row.alreadyInDb ?? 0}
                      </td>
                      <td className={cn(td, "text-xs tabular-nums text-dash-faint")}>
                        {row.syncedCount != null || row.leadLimit != null
                          ? `${row.syncedCount ?? "—"} / ${row.leadLimit ?? "—"}`
                          : "—"}
                      </td>
                      <td className={cn(td, "max-w-[260px] text-xs text-dash-muted")}>
                        {row.message ? (
                          <button
                            type="button"
                            onClick={() => setExpandedId(expanded ? null : row.id)}
                            className={cn(
                              "cursor-pointer rounded-sm text-left hover:text-dash-ink",
                              FOCUS_RING_CLASS,
                              expanded ? null : "line-clamp-1",
                            )}
                          >
                            {row.message}
                          </button>
                        ) : (
                          "—"
                        )}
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
