"use client";

import { useQuery } from "@apollo/client";
import {
  Building06Icon,
  Calendar03Icon,
  ChartLineData01Icon,
  Layers01Icon,
  RepeatIcon,
  UserGroupIcon,
  UserMultipleIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { ColumnBars, HBarList, TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { PANEL_SECTION_LABELS, PRODUCT_MODULE_LABELS } from "../constants";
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
import { ADMIN_ENGAGEMENT_QUERY, type AdminEngagementResponse } from "./analytics-queries";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import { COUNT_CHIP_CLASS, ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analyticsStyles";

const DAY_OPTIONS = [
  { value: "30", label: "30 días" },
  { value: "60", label: "60 días" },
  { value: "90", label: "90 días" },
] as const;

const dayLabel = (day: string) => formatDateShort(`${day}T12:00:00`, false);

/** Barras por día: con 30–90 días no cabe una fecha en cada una, solo las de los extremos. */
function DailyBars({ series }: { series: Array<{ day: string; users: number }> }) {
  if (series.length === 0) return null;
  return (
    <ColumnBars
      points={series.map((point) => ({
        key: point.day,
        label: dayLabel(point.day),
        value: point.users,
        title: `${dayLabel(point.day)}: ${point.users} persona${point.users === 1 ? "" : "s"}`,
      }))}
      ariaLabel="Personas activas por día"
      unitLabel="personas"
      heightClass="h-40"
      flat
      barClass="bg-tint-teal"
      peakClass="bg-tint-teal-fg"
    />
  );
}

/** Adoption: 60%+ green chip, 30–59% ink, under 30% faint. */
function adoptionClass(ratio: number) {
  if (ratio >= 0.6) return cn(COUNT_CHIP_CLASS, TONE_TILE_CLASS.green);
  if (ratio >= 0.3) return "font-medium text-dash-ink";
  return "font-medium text-dash-faint";
}

export default function EngagementPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const days = DAY_OPTIONS.find((option) => option.value === searchParams.get("dias"))?.value ?? "30";
  const { data, loading, error } = useQuery<AdminEngagementResponse>(ADMIN_ENGAGEMENT_QUERY, {
    variables: { input: { days: Number(days) } },
    fetchPolicy: "cache-and-network",
  });
  const engagement = data?.adminEngagement;

  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />;
  if (loading && !engagement) return <AdminLoadingRows rows={6} />;
  if (!engagement || !engagement.ready) {
    return (
      <AdminEmptyState
        title="Todavía no hay datos de uso"
        description="Se llenan con el tiempo que la gente tiene el panel abierto y con el resumen diario (pnpm usage:rollup en el back)."
      />
    );
  }

  const moduleKeys = engagement.plans[0]?.modules.map((module) => module.key) ?? [];
  const sections = engagement.sections.slice(0, 10).map((section) => ({
    key: section.key,
    label: `${PANEL_SECTION_LABELS[section.key] ?? section.key} · ${section.users} persona${section.users === 1 ? "" : "s"}`,
    count: section.views,
    barClass: "bg-tint-teal-fg",
  }));

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide note={`Datos hasta el ${dayLabel(engagement.through)}; hoy no cuenta porque va a medias.`}>
        Cuánta gente usa Kadesh y qué usa. Cuenta personas con el panel abierto, sin cuentas de prueba
        ni el equipo de Kadesh. Abajo, qué módulos aprovecha cada plan y qué secciones se abren más.
      </ViewGuide>

      <AdminStatStrip ariaLabel="Uso" columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
        <AdminStatTile bare icon={UserGroupIcon} iconTone="violet" label="Activas al día" value={engagement.dau.toLocaleString("es-MX")} hint="Promedio de 30 días" help={HELP.dau} />
        <AdminStatTile bare icon={UserMultipleIcon} iconTone="violet" label="En la semana" value={formatCredits(engagement.wau)} hint="Últimos 7 días" help={HELP.wau} />
        <AdminStatTile bare icon={Calendar03Icon} iconTone="violet" label="En el mes" value={formatCredits(engagement.mau)} hint="Últimos 30 días" help={HELP.mau} />
        <AdminStatTile
          bare
          icon={RepeatIcon}
          iconTone="teal"
          label="Qué tanto vuelven"
          help={HELP.stickiness}
          value={`${Math.round(engagement.stickiness * 100)}%`}
          hint="Activas al día ÷ en el mes"
        />
        <AdminStatTile bare icon={Building06Icon} iconTone="blue" label="Empresas (7 días)" value={formatCredits(engagement.activeCompanies7d)} help={HELP.activeCompanies7d} />
        <AdminStatTile bare icon={Building06Icon} iconTone="blue" label="Empresas (30 días)" value={formatCredits(engagement.activeCompanies30d)} help={HELP.activeCompanies30d} />
      </AdminStatStrip>

      <AdminSectionCard
        title="Personas activas por día"
        help={HELP.dailyActive}
        icon={ChartLineData01Icon}
        tone="teal"
        action={
          <AdminFilterChips
            options={[...DAY_OPTIONS]}
            value={days}
            onChange={(value) => setParams({ dias: value === "30" ? null : value })}
          />
        }
      >
        <DailyBars series={engagement.series} />
      </AdminSectionCard>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
        <AdminSectionCard
          title="Módulos que usa cada plan"
          help={HELP.modules}
          icon={Layers01Icon}
          tone="violet"
          description="Empresas activas o en prueba que usaron cada módulo en los últimos 30 días."
        >
          {engagement.plans.length === 0 ? (
            <p className="text-sm text-dash-faint">No hay empresas activas o en prueba.</p>
          ) : (
            <div className={TABLE_WRAP_CLASS}>
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr>
                    <th className={TH_CLASS}>Plan</th>
                    {moduleKeys.map((key) => (
                      <th key={key} className={TH_CLASS}>
                        {PRODUCT_MODULE_LABELS[key] ?? key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {engagement.plans.map((plan) => (
                    <tr key={plan.planName} className={ROW_CLASS}>
                      <td className={cn(TD_CLASS, "whitespace-nowrap text-dash-ink")}>
                        {plan.planName}
                        <span className="ml-1 text-xs text-dash-faint">({plan.companies})</span>
                      </td>
                      {plan.modules.map((module) => {
                        const ratio = plan.companies ? module.companies / plan.companies : 0;
                        return (
                          <td
                            key={module.key}
                            title={`${module.companies} de ${plan.companies}`}
                            className={cn(TD_CLASS, "tabular-nums")}
                          >
                            <span className={adoptionClass(ratio)}>{Math.round(ratio * 100)}%</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminSectionCard>

        <AdminSectionCard
          title="Secciones más abiertas"
          description="Veces que se abrió cada sección en los últimos 30 días."
          help={HELP.sections}
          icon={ViewIcon}
          tone="teal"
        >
          <HBarList items={sections} emptyLabel="Todavía no hay visitas registradas." flat />
        </AdminSectionCard>
      </div>
    </div>
  );
}
