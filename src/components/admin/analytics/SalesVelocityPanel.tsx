"use client";

import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CallIcon,
  ChampionIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DollarCircleIcon,
  HourglassIcon,
  BubbleChatIcon,
  Route01Icon,
  Building06Icon,
  TimeQuarterPassIcon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { DashAvatar, TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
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
  InfoTip,
  formatMoney,
} from "../ui";
import { pipelineLabel } from "../clients/company/format";
import { ADMIN_SALES_VELOCITY_QUERY, type AdminSalesVelocityResponse } from "./analytics-queries";
import { HELP } from "./help";
import { formatDays, formatHours, formatMinutes, formatRate, formatShare } from "kadesh/utils/sales-velocity-format";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import {
  CLICK_ROW_CLASS,
  COMPANY_LINK_CLASS,
  COUNT_CHIP_CLASS,
  ROW_CLASS,
  TABLE_WRAP_CLASS,
  TD_CLASS,
  TH_CLASS,
} from "./analyticsStyles";

/** Stalled count: amber chip when there are any, faint zero otherwise. */
function StalledCount({ value }: { value: number }) {
  if (!value) return <span className="tabular-nums text-dash-faint">0</span>;
  return <span className={cn(COUNT_CHIP_CLASS, TONE_TILE_CLASS.amber)}>{value}</span>;
}

/** Etapas de cierre: de ahí ya no se avanza ni se pierde. */
const FINAL_STAGES = new Set([
  "11 - Propuesta Rechazada",
  "12 - Cerrado Ganado",
  "13 - Cerrado Perdido",
  "14 - Descartado",
]);

/** Encabezado de tabla con su ayuda. */
function Th({ label, help, className }: { label: string; help?: string; className?: string }) {
  return (
    <th className={cn(TH_CLASS, className)}>
      <span className="inline-flex items-center gap-1">
        {label}
        {help ? <InfoTip label={label}>{help}</InfoTip> : null}
      </span>
    </th>
  );
}


/**
 * Analítica → Ventas: velocidad comercial de todas las empresas (historial de etapas, actividades
 * y WhatsApp). Cada número trae su ayuda (ⓘ) porque no todos en el equipo leen métricas.
 */
export default function SalesVelocityPanel() {
  const { searchParams, setParams, openCompany } = useAdminNavigation();
  const days = parseAnalyticsDays(searchParams.get("dias"));
  const { data, loading, error } = useQuery<AdminSalesVelocityResponse>(ADMIN_SALES_VELOCITY_QUERY, {
    variables: { input: { days: Number(days) } },
    fetchPolicy: "cache-and-network",
  });
  const v = data?.adminSalesVelocity;

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide
        note={v?.dataSince ? `Datos desde el ${formatDateShort(v.dataSince, false)}.` : "Todavía no hay historial de etapas."}
      >
        {HELP.salesHowTo}
      </ViewGuide>
      <AdminFilterChips
        label="Periodo"
        options={[...ANALYTICS_DAY_OPTIONS]}
        value={days}
        onChange={(value) => setParams({ dias: value === "90" ? null : value })}
      />

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && !v ? (
        <AdminLoadingRows rows={6} />
      ) : !v || !v.dataSince ? (
        <AdminEmptyState
          title="Todavía no hay historial de etapas"
          description="Se guarda desde esta versión cada vez que un lead cambia de etapa. Para recuperar lo que ya estaba registrado, corre pnpm pipeline:backfill en el back."
        />
      ) : (
        <>
          <AdminSectionCard
            title="Cierre"
            description={`Tratos que se cerraron en los últimos ${v.days} días.`}
            icon={ChampionIcon}
            tone="green"
          >
            <AdminStatStrip columns="grid-cols-2 lg:grid-cols-4" inset>
              <AdminStatTile
                bare
                icon={CheckmarkCircle02Icon}
                iconTone="green"
                label="Tasa de cierre"
                value={formatRate(v.winRate)}
                hint={`${v.won} ganados · ${v.lost} perdidos`}
                help={HELP.winRate}
              />
              <AdminStatTile
                bare
                icon={Clock01Icon}
                iconTone="blue"
                label="Ciclo de venta"
                value={formatDays(v.medianCycleDays)}
                hint={v.cycleSample ? `${v.cycleSample} trato${v.cycleSample === 1 ? "" : "s"} medidos` : "Sin tratos medidos"}
                help={HELP.salesCycle}
              />
              <AdminStatTile
                bare
                icon={DollarCircleIcon}
                iconTone="green"
                tone={v.wonValue ? "success" : "default"}
                label="Valor ganado"
                value={formatMoney(v.wonValue, "MXN")}
                help={HELP.wonValue}
              />
              <AdminStatTile
                bare
                icon={HourglassIcon}
                iconTone="amber"
                label="Estancados"
                value={v.stalled}
                hint="Sin moverse en 14 días o más"
                tone={v.stalled ? "warning" : "default"}
                help={HELP.stalled}
              />
            </AdminStatStrip>
          </AdminSectionCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
            <AdminSectionCard
              title="Primer contacto"
              description={`${v.newLeads} leads entraron al pipeline en el periodo.`}
              icon={CallIcon}
              tone="blue"
            >
              <AdminStatStrip columns="grid-cols-2" inset>
                <AdminStatTile
                  bare
                  icon={TimeQuarterPassIcon}
                  iconTone="blue"
                  label="Tiempo al primer contacto"
                  value={formatHours(v.medianFirstContactHours)}
                  hint={`${v.contacted} contactados`}
                  help={HELP.firstContact}
                />
                <AdminStatTile
                  bare
                  icon={CallIcon}
                  iconTone="blue"
                  label="Contactados en 48 h"
                  value={formatShare(v.contactedWithin2Days, v.newLeads)}
                  hint={`${v.contactedWithin2Days} de ${v.newLeads}`}
                  help={HELP.contacted2d}
                />
              </AdminStatStrip>
            </AdminSectionCard>
            <AdminSectionCard
              title="WhatsApp"
              description={`${v.whatsappInbound} mensajes de leads en el periodo.`}
              icon={WhatsappIcon}
              tone="green"
            >
              <AdminStatStrip columns="grid-cols-2 sm:grid-cols-3" inset>
                <AdminStatTile
                  bare
                  icon={TimeQuarterPassIcon}
                  iconTone="green"
                  label="Tiempo de respuesta"
                  value={formatMinutes(v.whatsappMedianResponseMinutes)}
                  hint={`${v.whatsappAnswered} contestados`}
                  help={HELP.waResponse}
                />
                <AdminStatTile
                  bare
                  icon={WhatsappIcon}
                  iconTone="green"
                  label="Contestados en 1 h"
                  value={formatShare(v.whatsappAnsweredWithin1h, v.whatsappInbound)}
                  hint={`${v.whatsappAnsweredWithin1h} de ${v.whatsappInbound}`}
                  help={HELP.waWithin1h}
                />
                <AdminStatTile
                  bare
                  icon={BubbleChatIcon}
                  iconTone="teal"
                  label="Los leads contestan"
                  value={formatShare(v.whatsappReplied, v.whatsappConversations)}
                  hint={`${v.whatsappReplied} de ${v.whatsappConversations} conversaciones`}
                  help={HELP.waReplyRate}
                />
              </AdminStatStrip>
            </AdminSectionCard>
          </div>

          <AdminSectionCard title="Etapas del pipeline" help={HELP.salesStages} icon={Route01Icon} tone="violet">
            {v.stages.length === 0 ? (
              <p className="text-sm text-dash-faint">Ningún lead cambió de etapa en el periodo.</p>
            ) : (
              <div className={TABLE_WRAP_CLASS}>
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr>
                      <Th label="Etapa" />
                      <Th label="Entraron" help={HELP.stageEntered} />
                      <Th label="Avanzaron" help={HELP.stageAdvanced} />
                      <Th label="Se perdieron" help={HELP.stageLost} />
                      <Th label="Días en la etapa" help={HELP.stageDays} />
                      <Th label="Estancados" help={HELP.stageStalled} />
                    </tr>
                  </thead>
                  <tbody>
                    {v.stages.map((row) => (
                      <tr key={row.stage} className={ROW_CLASS}>
                        <td className={cn(TD_CLASS, "text-dash-ink")}>{pipelineLabel(row.stage)}</td>
                        <td className={cn(TD_CLASS, "tabular-nums text-dash-ink")}>{row.entered}</td>
                        <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-muted")}>
                          {FINAL_STAGES.has(row.stage) ? (
                            "—"
                          ) : (
                            <>
                              <span className="text-dash-ink">{formatShare(row.advanced, row.entered)}</span>{" "}
                              <span className="text-xs">({row.advanced})</span>
                            </>
                          )}
                        </td>
                        <td className={cn(TD_CLASS, "tabular-nums text-dash-muted")}>
                          {FINAL_STAGES.has(row.stage) ? "—" : row.lost}
                        </td>
                        <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-muted")}>
                          {formatDays(row.medianDays)}
                        </td>
                        <td className={TD_CLASS}>
                          <StalledCount value={row.stalled} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminSectionCard>

          <AdminSectionCard title="Por empresa" help={HELP.salesCompanies} icon={Building06Icon} tone="blue">
            {v.companies.length === 0 ? (
              <p className="text-sm text-dash-faint">Ninguna empresa movió leads en el periodo.</p>
            ) : (
              <>
                <ul className="flex flex-col divide-y divide-dash-line md:hidden">
                  {v.companies.map((company) => (
                    <li key={company.companyId}>
                      <button
                        type="button"
                        onClick={() => openCompany(company.companyId)}
                        className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-start gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-dash-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]"
                      >
                        <DashAvatar name={company.companyName} tone="person" toneKey={company.companyId} />
                        <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="min-w-0 truncate font-semibold text-dash-ink">{company.companyName}</span>
                          {company.stalled ? (
                            <span className={cn(COUNT_CHIP_CLASS, TONE_TILE_CLASS.amber)}>
                              {company.stalled} estancados
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1 block text-xs text-dash-muted">
                          Cierre {formatRate(company.winRate)} · ciclo {formatDays(company.medianCycleDays)} · primer
                          contacto {formatHours(company.medianFirstContactHours)}
                        </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className={cn(TABLE_WRAP_CLASS, "hidden md:block")}>
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr>
                        <Th label="Empresa" />
                        <Th label="Leads nuevos" help={HELP.stageEntered} />
                        <Th label="Ganados" />
                        <Th label="Tasa de cierre" help={HELP.winRate} />
                        <Th label="Ciclo de venta" help={HELP.salesCycle} />
                        <Th label="Primer contacto" help={HELP.firstContact} />
                        <Th label="Estancados" help={HELP.stalled} />
                        <th className={cn(TH_CLASS, "w-8")}>
                          <span className="sr-only">Abrir</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {v.companies.map((company) => (
                        <tr
                          key={company.companyId}
                          onClick={() => openCompany(company.companyId)}
                          className={cn(CLICK_ROW_CLASS, "text-dash-soft")}
                        >
                          <td className={TD_CLASS}>
                            <span className="flex items-center gap-2.5">
                            <DashAvatar name={company.companyName} tone="person" toneKey={company.companyId} />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openCompany(company.companyId);
                              }}
                              className={COMPANY_LINK_CLASS}
                            >
                              {company.companyName}
                            </button>
                            </span>
                          </td>
                          <td className={cn(TD_CLASS, "tabular-nums")}>{company.entered}</td>
                          <td className={cn(TD_CLASS, "tabular-nums")}>{company.won}</td>
                          <td className={cn(TD_CLASS, "tabular-nums")}>{formatRate(company.winRate)}</td>
                          <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums")}>{formatDays(company.medianCycleDays)}</td>
                          <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums")}>{formatHours(company.medianFirstContactHours)}</td>
                          <td className={TD_CLASS}>
                            <StalledCount value={company.stalled} />
                          </td>
                          <td className={cn(TD_CLASS, "text-dash-faint")}>
                            <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </AdminSectionCard>
        </>
      )}
    </div>
  );
}
