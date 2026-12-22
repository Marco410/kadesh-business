"use client";

import { useQuery } from "@apollo/client";
import { UserCheck01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
} from "../ui";
import { monthLabel } from "../clients/company/format";
import { ADMIN_COHORTS_QUERY, type AdminCohortsResponse } from "./analytics-queries";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import { TABLE_WRAP_CLASS, TH_BASE_CLASS } from "./analyticsStyles";

const MONTH_OPTIONS = [
  { value: "6", label: "6 meses" },
  { value: "12", label: "12 meses" },
] as const;

/**
 * Más uso, más intenso el naranja de marca (#f7945e en 5 pasos, sin degradados). El texto va en
 * tinta #141414 sobre los pasos fuertes (8:1 sobre el sólido) y en `dash-ink` sobre los suaves.
 */
function cellClass(ratio: number) {
  if (ratio >= 0.8) return "bg-[#f7945e] text-[#141414]";
  if (ratio >= 0.6) return "bg-[color-mix(in_srgb,#f7945e_72%,transparent)] text-[#141414]";
  if (ratio >= 0.4) return "bg-[color-mix(in_srgb,#f7945e_48%,transparent)] text-dash-ink";
  if (ratio >= 0.2) return "bg-[color-mix(in_srgb,#f7945e_28%,transparent)] text-dash-ink";
  if (ratio > 0) return "bg-tint-orange text-tint-orange-fg";
  return "bg-dash-surface-2 text-dash-faint";
}

/**
 * Retención por mes de registro: de las empresas que se dieron de alta en un mes, qué parte
 * siguió usando Kadesh cada mes después (mes 0 = el de registro).
 */
export default function RetentionPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const months = searchParams.get("meses") === "12" ? "12" : "6";
  const { data, loading, error } = useQuery<AdminCohortsResponse>(ADMIN_COHORTS_QUERY, {
    variables: { input: { months: Number(months) } },
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.adminCohorts.rows ?? [];
  const columns = Math.max(0, ...rows.map((row) => row.active.length));

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide>
        Cada fila es un mes de registro. Cada columna, qué parte de esas empresas usó Kadesh ese
        mes: entró al panel, extrajo, movió algo del CRM o cotizó. Léela de izquierda a derecha: si
        el naranja se apaga rápido, las empresas se van pronto.
      </ViewGuide>
      <AdminFilterChips
        label="Meses"
        options={[...MONTH_OPTIONS]}
        value={months}
        onChange={(value) => setParams({ meses: value === "6" ? null : value })}
      />

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={6} />
      ) : rows.every((row) => row.size === 0) ? (
        <AdminEmptyState title="No hay registros en estos meses" description="Prueba con 12 meses." />
      ) : (
        <AdminSectionCard
          title="Retención por mes de registro"
          description="Mes 0 = el mes en que se registraron."
          help={HELP.retention}
          icon={UserCheck01Icon}
          tone="teal"
        >
          <div className={cn(TABLE_WRAP_CLASS, "p-1.5")}>
            <table className="w-full min-w-[560px] border-separate border-spacing-1 text-left text-sm">
              <thead>
                <tr>
                  <th className={cn(TH_BASE_CLASS, "rounded-md border-b-0 px-2 py-2")}>Registro</th>
                  <th className={cn(TH_BASE_CLASS, "rounded-md border-b-0 px-2 py-2")}>Empresas</th>
                  {Array.from({ length: columns }, (_, index) => (
                    <th key={index} className={cn(TH_BASE_CLASS, "rounded-md border-b-0 px-2 py-2 text-center")}>
                      Mes {index}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const [year, month] = row.month.split("-").map(Number);
                  return (
                    <tr key={row.month}>
                      <td className="whitespace-nowrap py-1 pr-2 capitalize text-dash-ink">
                        {monthLabel(year, month)}
                      </td>
                      <td className="py-1 pr-2 tabular-nums text-dash-muted">{row.size}</td>
                      {Array.from({ length: columns }, (_, index) => {
                        if (index >= row.active.length) return <td key={index} aria-hidden />;
                        const active = row.active[index];
                        const ratio = row.size ? active / row.size : 0;
                        return (
                          <td
                            key={index}
                            title={`${active} de ${row.size}`}
                            className={cn(
                              "h-9 min-w-12 rounded-md text-center text-xs font-semibold tabular-nums",
                              row.size ? cellClass(ratio) : "text-dash-faint",
                            )}
                          >
                            {row.size ? `${Math.round(ratio * 100)}%` : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-dash-faint">
            El mes actual va a medias. Las cuentas de prueba interna no cuentan.
          </p>
        </AdminSectionCard>
      )}
    </div>
  );
}
