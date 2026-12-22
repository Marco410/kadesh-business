"use client";

import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { ChartLineData01Icon } from "@hugeicons/core-free-icons";
import { ColumnBars, TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS, ROW_CLASS } from "../../../analytics/analyticsStyles";
import { LABEL_CLASS } from "../../clientsStyles";
import { cn } from "kadesh/utils/cn";
import { AdminSectionCard, formatCredits } from "../../../ui";
import { formatMinutes } from "../format";
import {
  ADMIN_COMPANY_TRENDS_QUERY,
  type AdminBenchmarkMetric,
  type AdminCompanyTrendsResponse,
} from "../../ops-queries";

const WEEKS = 12;

const METRIC_LABELS: Record<string, string> = {
  activeMinutes: "Tiempo con el panel abierto",
  extractions: "Extracciones",
  crmChanges: "Cambios en el CRM",
  activitiesLogged: "Actividades registradas",
  quotationsCreated: "Cotizaciones creadas",
};

function value(key: string, amount: number) {
  return key === "activeMinutes" ? formatMinutes(amount) : formatCredits(amount);
}

/** Arriba / abajo de la mediana de su plan, con un margen para no marcar diferencias chicas. */
function comparison(metric: AdminBenchmarkMetric): { label: string; tone: string } | null {
  if (metric.median == null) return null;
  if (metric.median === 0 && metric.company === 0) {
    return { label: "Igual", tone: TONE_TILE_CLASS.gray };
  }
  const ratio = metric.median === 0 ? Infinity : metric.company / metric.median;
  if (ratio >= 1.2) {
    return { label: "Arriba", tone: TONE_TILE_CLASS.green };
  }
  if (ratio <= 0.8) {
    return { label: "Abajo", tone: TONE_TILE_CLASS.amber };
  }
  return { label: "En la media", tone: TONE_TILE_CLASS.gray };
}

/**
 * Tendencia de 12 semanas (resumen diario) y comparación de las últimas 4 semanas contra la
 * mediana de las empresas con el mismo plan.
 */
export default function TrendsCard({ companyId }: { companyId: string }) {
  const { data, error } = useQuery<AdminCompanyTrendsResponse>(ADMIN_COMPANY_TRENDS_QUERY, {
    variables: { companyId, weeks: WEEKS },
    fetchPolicy: "cache-and-network",
  });
  const trends = data?.adminCompanyTrends ?? null;

  const bars = useMemo(
    () =>
      (trends?.weeks ?? []).map((week) => ({
        weekStart: week.weekStart,
        label: new Date(`${week.weekStart}T12:00:00`).toLocaleDateString("es-MX", {
          day: "numeric",
          month: "short",
        }),
        count: week.activeMinutes,
      })),
    [trends?.weeks],
  );

  if (error || !trends) return null;

  if (!trends.ready) {
    return (
      <AdminSectionCard
        title="Tendencia"
        description="Últimas 12 semanas y comparación con su plan."
        icon={ChartLineData01Icon}
        tone="teal"
      >
        <p className="text-sm text-dash-muted">
          Todavía no hay resumen diario de uso. Se arma cada noche; para llenar semanas pasadas se
          corre <code className="rounded bg-dash-surface-2 px-1">pnpm usage:rollup</code> en
          el back.
        </p>
      </AdminSectionCard>
    );
  }

  return (
    <AdminSectionCard
      title="Tendencia"
      description="Minutos con el panel abierto por semana (últimas 12)."
      icon={ChartLineData01Icon}
      tone="teal"
    >
      <ColumnBars
        points={bars.map((bar) => ({ key: bar.weekStart, label: bar.label, value: bar.count }))}
        ariaLabel="Minutos con el panel abierto por semana"
        unitLabel="minutos"
        flat
        barClass="bg-tint-teal"
        peakClass="bg-tint-teal-fg"
      />

      <div className="mt-5">
        <h4 className={LABEL_CLASS}>
          Últimas 4 semanas contra su plan
        </h4>
        <p className="mt-0.5 text-xs text-dash-muted">
          {trends.planName
            ? trends.peers >= 3
              ? `Mediana de ${trends.peers} empresas con el plan ${trends.planName}.`
              : `Hay ${trends.peers} empresa${trends.peers === 1 ? "" : "s"} más con el plan ${trends.planName}: muy pocas para comparar.`
            : "Sin plan para comparar."}
        </p>
        <div className={cn(TABLE_WRAP_CLASS, "relative mt-3")}>
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr>
                <th className={TH_CLASS}>Métrica</th>
                <th className={cn(TH_CLASS, "text-right")}>Esta empresa</th>
                <th className={cn(TH_CLASS, "text-right")}>Mediana del plan</th>
                <th className={TH_CLASS}>
                  <span className="sr-only">Comparación</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {trends.benchmark.map((metric) => {
                const verdict = comparison(metric);
                return (
                  <tr key={metric.key} className={ROW_CLASS}>
                    <td className={cn(TD_CLASS, "text-dash-ink")}>
                      {METRIC_LABELS[metric.key] ?? metric.key}
                    </td>
                    <td className={cn(TD_CLASS, "whitespace-nowrap text-right font-k-display font-semibold tabular-nums text-dash-ink")}>
                      {value(metric.key, metric.company)}
                    </td>
                    <td className={cn(TD_CLASS, "whitespace-nowrap text-right tabular-nums text-dash-muted")}>
                      {metric.median == null ? "—" : value(metric.key, metric.median)}
                    </td>
                    <td className={TD_CLASS}>
                      {verdict ? (
                        <span className={cn("whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", verdict.tone)}>
                          {verdict.label}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminSectionCard>
  );
}
