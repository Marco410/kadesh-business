"use client";

import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Download04Icon, MapPinIcon, MapsSearchIcon, PercentCircleIcon, Location01Icon, Tag01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { ACCENT_LINK_CLASS } from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
import { getCategoryLabel } from "kadesh/components/profile/sales/helpers/category";
import { formatDate } from "kadesh/utils/format-date";
import { ANALYTICS_DAY_OPTIONS, parseAnalyticsDays } from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  formatCredits,
} from "../ui";
import { ADMIN_DEMAND_GAPS_QUERY, type AdminDemandGapsResponse } from "./analytics-queries";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analyticsStyles";

const THRESHOLD_OPTIONS = [
  { value: "0", label: "Sin resultados" },
  { value: "5", label: "5 o menos" },
  { value: "10", label: "10 o menos" },
] as const;

function mapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lng}`;
}

function ZoneLink({ lat, lng }: { lat: number; lng: number }) {
  return (
    <a
      href={mapsUrl(lat, lng)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(ACCENT_LINK_CLASS, "inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium")}
    >
      <HugeiconsIcon icon={MapPinIcon} size={14} aria-hidden />
      {lat.toFixed(1)}, {lng.toFixed(1)}
      <span className="sr-only">(abre Google Maps)</span>
    </a>
  );
}

/**
 * Demanda no cubierta: extracciones que trajeron pocos resultados. Dice dónde falta cobertura
 * de Google Maps / INEGI o qué giros buscan los clientes sin encontrar.
 */
export default function DemandPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const days = parseAnalyticsDays(searchParams.get("dias"));
  const threshold =
    THRESHOLD_OPTIONS.find((option) => option.value === searchParams.get("umbral"))?.value ?? "5";
  const { data, loading, error } = useQuery<AdminDemandGapsResponse>(ADMIN_DEMAND_GAPS_QUERY, {
    variables: { input: { days: Number(days), threshold: Number(threshold) } },
    fetchPolicy: "cache-and-network",
  });
  const demand = data?.adminDemandGaps;
  const lowPct = demand?.runs ? Math.round((demand.lowRuns / demand.runs) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide>
        Qué buscan los clientes sin encontrar: extracciones que terminaron bien pero trajeron pocos
        negocios. Empieza por &quot;Huecos&quot;: el mismo giro buscado varias veces en la misma zona.
        Las extracciones con error y las de cuentas de prueba no cuentan.
      </ViewGuide>
      <div className="flex flex-col gap-3">
        <AdminFilterChips
          label="Periodo"
          options={[...ANALYTICS_DAY_OPTIONS]}
          value={days}
          onChange={(value) => setParams({ dias: value === "90" ? null : value })}
        />
        <AdminFilterChips
          label="Pocos ="
          options={[...THRESHOLD_OPTIONS]}
          value={threshold}
          onChange={(value) => setParams({ umbral: value === "5" ? null : value })}
        />
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && !demand ? (
        <AdminLoadingRows rows={6} />
      ) : !demand || demand.runs === 0 ? (
        <AdminEmptyState title="No hay extracciones en este periodo" description="Elige un periodo más largo." />
      ) : (
        <>
          <AdminStatStrip ariaLabel="Extracciones del periodo" columns="grid-cols-2 sm:grid-cols-3">
            <AdminStatTile bare icon={Download04Icon} iconTone="orange" label="Extracciones" value={formatCredits(demand.runs)} help={HELP.demandRuns} />
            <AdminStatTile bare icon={Alert02Icon} iconTone="amber" label="Con pocos resultados" value={formatCredits(demand.lowRuns)} tone={demand.lowRuns ? "warning" : "default"} help={HELP.demandLow} />
            <AdminStatTile bare icon={PercentCircleIcon} iconTone="amber" label="Porcentaje" value={`${lowPct}%`} />
          </AdminStatStrip>

          <AdminSectionCard
            title="Huecos: giro + zona"
            help={HELP.demandGaps}
            icon={MapsSearchIcon}
            tone="amber"
            description="Lo que se buscó 2 veces o más en la misma zona y salió con pocos resultados."
          >
            {demand.gaps.length === 0 ? (
              <p className="text-sm text-dash-faint">Ningún giro se repitió con pocos resultados en una misma zona.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-dash-line">
                {demand.gaps.map((gap) => (
                  <li key={`${gap.category}-${gap.lat}-${gap.lng}`} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-dash-ink">{getCategoryLabel(gap.category)}</p>
                      <p className="text-xs text-dash-muted">
                        {gap.lowRuns} de {gap.runs} con pocos resultados · promedio {gap.avgResults} ·{" "}
                        {gap.companies} empresa{gap.companies === 1 ? "" : "s"}
                        {gap.lastAt ? ` · última ${formatDate(gap.lastAt)}` : ""}
                      </p>
                    </div>
                    <ZoneLink lat={gap.lat} lng={gap.lng} />
                  </li>
                ))}
              </ul>
            )}
          </AdminSectionCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
            <AdminSectionCard title="Por giro" description="Giros con más extracciones flojas." help={HELP.demandCategories} icon={Tag01Icon} tone="orange">
              <div className={TABLE_WRAP_CLASS}>
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr>
                      <th className={TH_CLASS}>Giro</th>
                      <th className={TH_CLASS}>Flojas</th>
                      <th className={TH_CLASS}>Promedio</th>
                      <th className={TH_CLASS}>Empresas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demand.categories.map((row) => (
                      <tr key={row.category} className={ROW_CLASS}>
                        <td className={cn(TD_CLASS, "text-dash-ink")}>{getCategoryLabel(row.category)}</td>
                        <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-ink")}>
                          {row.lowRuns} <span className="text-xs text-dash-faint">de {row.runs}</span>
                        </td>
                        <td className={cn(TD_CLASS, "tabular-nums text-dash-muted")}>{row.avgResults}</td>
                        <td className={cn(TD_CLASS, "tabular-nums text-dash-muted")}>{row.companies}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminSectionCard>

            <AdminSectionCard title="Por zona" description="Zonas con más extracciones flojas y qué se buscó ahí." help={HELP.demandZones} icon={Location01Icon} tone="blue">
              <ul className="flex flex-col divide-y divide-dash-line">
                {demand.zones.map((zone) => (
                  <li key={`${zone.lat}-${zone.lng}`} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-dash-ink">
                        {zone.topCategories.map((category) => getCategoryLabel(category)).join(", ") || "Varios giros"}
                      </p>
                      <p className="text-xs text-dash-muted">
                        {zone.lowRuns} de {zone.runs} flojas · {zone.companies} empresa{zone.companies === 1 ? "" : "s"}
                      </p>
                    </div>
                    <ZoneLink lat={zone.lat} lng={zone.lng} />
                  </li>
                ))}
              </ul>
            </AdminSectionCard>
          </div>
        </>
      )}
    </div>
  );
}
