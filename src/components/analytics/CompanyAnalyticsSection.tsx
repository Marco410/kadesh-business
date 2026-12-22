"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Analytics01Icon,
  ArrowRight01Icon,
  CallIcon,
  ChampionIcon,
  Clock01Icon,
  DollarCircleIcon,
  HourglassIcon,
  InformationCircleIcon,
  Message01Icon,
  Timer02Icon,
  UserMultiple02Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import {
  DashAvatar,
  TONE_FILL_CLASS,
  TONE_TEXT_CLASS,
  TONE_TILE_CLASS,
  ToneIcon,
  initialsOf,
  personTone,
  type AppTone,
} from "kadesh/components/app-shell";
import {
  PipelineStatusDot,
  pipelineStatusTone,
} from "kadesh/components/profile/sales/PipelineStatusDot";
import { InfoTip } from "kadesh/components/shared";
import { Routes } from "kadesh/core/routes";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import {
  formatDays,
  formatHours,
  formatMinutes,
  formatRate,
  formatShare,
} from "kadesh/utils/sales-velocity-format";
import { ANALYTICS_HELP as HELP } from "./help";
import {
  COMPANY_ANALYTICS_QUERY,
  type CompanyAnalyticsResponse,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  CARD_CLASS,
  HEADING_CLASS,
  KPI_VALUE_CLASS,
  META_CLASS,
  NUM_CLASS,
  PAGE_TITLE_CLASS,
  PANEL_CLASS,
  ROW_LINK_CLASS,
  SECTION_TONE,
  SEGMENTED_CLASS,
  STALLED_TEXT_CLASS,
  STRIP_CLASS,
  TABLE_WRAP_CLASS,
  TD_CLASS,
  TH_CLASS,
  segmentClass,
} from "./analyticsStyles";

const PERIODS = [
  { days: 30, label: "30 días" },
  { days: 90, label: "90 días" },
  { days: 180, label: "6 meses" },
  { days: 365, label: "1 año" },
] as const;

/** Etapas de cierre: de ahí ya no se avanza ni se pierde. */
const FINAL_STAGES = new Set([
  "11 - Propuesta Rechazada",
  "12 - Cerrado Ganado",
  "13 - Cerrado Perdido",
  "14 - Descartado",
]);

const stageLabel = (stage: string) => stage.replace(/^\d+\s*-\s*/, "");

const money = (amount: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);

/** Group of stats: tinted 22px tile + Inter Tight title, optional description and help. */
function Group({
  title,
  description,
  help,
  icon,
  tone,
  children,
}: {
  title: string;
  description?: string;
  help?: string;
  icon: IconSvgElement;
  tone: AppTone;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <h3 className={cn(HEADING_CLASS, "flex items-center gap-2")}>
        <ToneIcon icon={icon} tone={tone} size="card" />
        {title}
        {help ? <InfoTip label={title}>{help}</InfoTip> : null}
      </h3>
      {description ? (
        <p className="mt-1 text-sm text-dash-muted">{description}</p>
      ) : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

type StatCell = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  help: string;
  /** Color layer: tinted 26px tile next to the label, by meaning. */
  icon: IconSvgElement;
  tone: AppTone;
  /** Numeral in the tone's color (won value, stalled > 0). */
  toneValue?: boolean;
};

/** Bordered stat strip (same look as the Clientes strip): hairline dividers via a 1px gap. */
function StatStrip({ cells, columns }: { cells: StatCell[]; columns: string }) {
  return (
    <div className={cn(STRIP_CLASS, "gap-px bg-dash-line", columns)}>
      {cells.map((cell, index) => (
        <div
          key={cell.label}
          className={cn(
            "min-w-0 bg-dash-surface px-4 py-4 sm:px-[18px]",
            // An odd last cell spans the phone row so no empty gap shows the divider color.
            cells.length % 2 === 1 && index === cells.length - 1 ? "col-span-2 sm:col-span-1" : "",
          )}
        >
          <p className={cn(META_CLASS, "flex items-center gap-1 text-[0.64rem]")}>
            <ToneIcon icon={cell.icon} tone={cell.tone} className="mr-1" />
            <span className="min-w-0">{cell.label}</span>
            <InfoTip label={cell.label}>{cell.help}</InfoTip>
          </p>
          <p
            className={cn(
              "mt-2.5 truncate",
              KPI_VALUE_CLASS,
              cell.toneValue ? TONE_TEXT_CLASS[cell.tone] : "text-dash-ink",
            )}
          >
            {cell.value}
          </p>
          {cell.hint ? (
            <p className="mt-1.5 font-k-mono text-[0.7rem] text-dash-muted">{cell.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Th({ label, help, className }: { label: string; help?: string; className?: string }) {
  return (
    <th className={cn(TH_CLASS, className ?? "")}>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {label}
        {help ? <InfoTip label={label}>{help}</InfoTip> : null}
      </span>
    </th>
  );
}

/**
 * Analítica de ventas del cliente (módulo `analytics`). Solo datos de su empresa; quien no puede ver
 * al equipo ve solo sus leads. Cada número trae su ayuda (ⓘ) y la sección empieza con instrucciones.
 */
export default function CompanyAnalyticsSection() {
  const [days, setDays] = useState<number>(90);
  const { data, loading, error } = useQuery<CompanyAnalyticsResponse>(
    COMPANY_ANALYTICS_QUERY,
    {
      variables: { input: { days } },
      fetchPolicy: "cache-and-network",
    },
  );
  const a = data?.companyAnalytics;

  const maxEntered = Math.max(1, ...(a?.stages ?? []).map((row) => row.entered));
  const headerMeta = a?.dataSince
    ? [a.scope === "own" ? "Tus leads" : "Todo el equipo", `${a.days} días`].join(" · ")
    : null;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Analítica = teal). */}
          <ToneIcon icon={Analytics01Icon} tone={SECTION_TONE} size="page" />
          <h2 className={PAGE_TITLE_CLASS}>Analítica</h2>
        </div>
        {headerMeta ? (
          <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>{headerMeta}</p>
        ) : null}
        <p className="mt-2 text-sm text-dash-muted">
          {a?.scope === "own"
            ? "Tus números de venta: solo los leads que tienes asignados."
            : "Los números de venta de todo tu equipo."}
        </p>
      </div>

      <div
        data-tour="analytics-guide"
        className={cn(PANEL_CLASS, "flex items-start gap-3 text-sm text-dash-soft")}
      >
        <ToneIcon icon={InformationCircleIcon} tone={SECTION_TONE} />
        <div className="min-w-0">
          <p className="font-k-display font-bold tracking-[-0.01em] text-dash-ink">
            Cómo leer esta sección
          </p>
          <p className="mt-1">{HELP.guide}</p>
          <p className="mt-1.5 font-k-mono text-[0.7rem] text-dash-muted">
            {a?.dataSince
              ? `Datos desde el ${formatDateShort(a.dataSince, false)}. `
              : ""}
            Toca el ícono ⓘ de cada número para saber qué es.
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Periodo"
        data-tour="analytics-period"
        className="flex flex-wrap items-center gap-x-3 gap-y-2"
      >
        <span className={META_CLASS}>Periodo</span>
        <div className={SEGMENTED_CLASS}>
          {PERIODS.map((period) => (
            <button
              key={period.days}
              type="button"
              aria-pressed={days === period.days}
              onClick={() => setDays(period.days)}
              className={segmentClass(days === period.days)}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-[20px] bg-tint-red p-4 text-sm text-tint-red-fg">
          {friendlyErrorText(error, "No se pudo cargar la analítica. Intenta de nuevo.")}
        </div>
      ) : loading && !a ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="dash-shimmer h-28 rounded-[20px]" />
          ))}
        </div>
      ) : !a || !a.dataSince ? (
        <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-12 text-center">
          <ToneIcon icon={Analytics01Icon} tone={SECTION_TONE} size="page" className="mx-auto mb-4" />
          <p className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
            Todavía no hay datos
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-dash-muted">
            Los números empiezan a salir cuando mueves tus leads de etapa en
            Clientes.
          </p>
        </div>
      ) : (
        <>
          <div data-tour="analytics-kpis" className="flex flex-col gap-6">
            <Group
              title="Cierre"
              description={`Tratos que cerraste en los últimos ${a.days} días.`}
              icon={ChampionIcon}
              tone="green"
            >
              <StatStrip
                columns="grid-cols-2 lg:grid-cols-4"
                cells={[
                  {
                    label: "Tasa de cierre",
                    value: formatRate(a.winRate),
                    hint: `${a.won} ${a.won === 1 ? "ganado" : "ganados"} · ${a.lost} ${a.lost === 1 ? "perdido" : "perdidos"}`,
                    help: HELP.winRate,
                    icon: ChampionIcon,
                    tone: "green",
                  },
                  {
                    label: "Ciclo de venta",
                    value: formatDays(a.medianCycleDays),
                    help: HELP.salesCycle,
                    icon: Clock01Icon,
                    tone: "blue",
                  },
                  {
                    label: "Valor ganado",
                    value: money(a.wonValue),
                    help: HELP.wonValue,
                    icon: DollarCircleIcon,
                    tone: "green",
                    toneValue: true,
                  },
                  {
                    label: "Estancados",
                    value: a.stalled,
                    hint: "Sin moverse en 14 días o más",
                    help: HELP.stalled,
                    icon: HourglassIcon,
                    tone: a.stalled > 0 ? "amber" : "gray",
                    toneValue: a.stalled > 0,
                  },
                ]}
              />
            </Group>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start">
              <Group
                title="Primer contacto"
                description={`${a.newLeads} leads nuevos en el periodo.`}
                icon={CallIcon}
                tone="blue"
              >
                <StatStrip
                  columns="grid-cols-2"
                  cells={[
                    {
                      label: "Tiempo al primer contacto",
                      value: formatHours(a.medianFirstContactHours),
                      hint: `${a.contacted} contactados`,
                      help: HELP.firstContact,
                      icon: CallIcon,
                      tone: "blue",
                    },
                    {
                      label: "Contactados en 48 h",
                      value: formatShare(a.contactedWithin2Days, a.newLeads),
                      hint: `${a.contactedWithin2Days} de ${a.newLeads}`,
                      help: HELP.contacted2d,
                      icon: Timer02Icon,
                      tone: "blue",
                    },
                  ]}
                />
              </Group>
              <Group
                title="WhatsApp"
                description={`${a.whatsappInbound} mensajes de clientes en el periodo.`}
                icon={WhatsappIcon}
                tone="green"
              >
                <StatStrip
                  columns="grid-cols-2 sm:grid-cols-3"
                  cells={[
                    {
                      label: "Tiempo de respuesta",
                      value: formatMinutes(a.whatsappMedianResponseMinutes),
                      help: HELP.waResponse,
                      icon: WhatsappIcon,
                      tone: "green",
                    },
                    {
                      label: "Contestados en 1 h",
                      value: formatShare(a.whatsappAnsweredWithin1h, a.whatsappInbound),
                      hint: `${a.whatsappAnsweredWithin1h} de ${a.whatsappInbound}`,
                      help: HELP.waWithin1h,
                      icon: Timer02Icon,
                      tone: "green",
                    },
                    {
                      label: "Te contestan",
                      value: formatShare(a.whatsappReplied, a.whatsappConversations),
                      hint: `${a.whatsappReplied} de ${a.whatsappConversations}`,
                      help: HELP.waReplyRate,
                      icon: Message01Icon,
                      tone: "green",
                    },
                  ]}
                />
              </Group>
            </div>
          </div>

          <Group title="Etapas de tu pipeline" help={HELP.stages} icon={Analytics01Icon} tone="violet">
            {a.stages.length === 0 ? (
              <p className="text-sm text-dash-faint">
                Ningún lead cambió de etapa en el periodo.
              </p>
            ) : (
              <div className={cn(TABLE_WRAP_CLASS, "overflow-x-auto")}>
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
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
                    {a.stages.map((row) => {
                      const final = FINAL_STAGES.has(row.stage);
                      const tone = pipelineStatusTone(row.stage);
                      return (
                        <tr key={row.stage} className="text-dash-soft [&:last-child>td]:border-b-0">
                          <td className={TD_CLASS}>
                            <PipelineStatusDot status={row.stage} variant="pill" size="sm" label={stageLabel(row.stage)} />
                          </td>
                          <td className={cn(TD_CLASS, "w-[30%]")}>
                            {/* Funnel bar: width relative to the busiest stage, in the status family tone. */}
                            <span className="flex items-center gap-2.5">
                              <span className={cn(NUM_CLASS, "w-8 shrink-0 text-dash-ink")}>{row.entered}</span>
                              <span aria-hidden="true" className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-dash-surface-2">
                                <span
                                  className={cn("block h-full rounded-full", TONE_FILL_CLASS[tone])}
                                  style={{ width: `${Math.max((row.entered / maxEntered) * 100, row.entered ? 3 : 0)}%` }}
                                />
                              </span>
                            </span>
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS, "whitespace-nowrap")}>
                            {final
                              ? "—"
                              : `${formatShare(row.advanced, row.entered)} (${row.advanced})`}
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS)}>
                            {final ? "—" : row.lost}
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS, "whitespace-nowrap")}>
                            {formatDays(row.medianDays)}
                          </td>
                          <td
                            className={cn(
                              TD_CLASS,
                              NUM_CLASS,
                              row.stalled ? STALLED_TEXT_CLASS : "text-dash-faint",
                            )}
                          >
                            {row.stalled}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Group>

          {a.scope === "team" ? (
            <Group title="Tu equipo" help={HELP.team} icon={UserMultiple02Icon} tone="teal">
              {a.sellers.length === 0 ? (
                <p className="text-sm text-dash-faint">
                  Nadie movió leads en el periodo.
                </p>
              ) : (
                <div className={cn(TABLE_WRAP_CLASS, "overflow-x-auto")}>
                  <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                    <thead>
                      <tr>
                        <Th label="Vendedor" />
                        <Th label="Leads nuevos" help={HELP.stageEntered} />
                        <Th label="Primer contacto" help={HELP.firstContact} />
                        <Th label="Ganados" />
                        <Th label="Tasa de cierre" help={HELP.winRate} />
                        <Th label="Estancados" help={HELP.stalled} />
                        <Th label="Actividades" />
                        <Th label="WhatsApp" />
                      </tr>
                    </thead>
                    <tbody>
                      {a.sellers.map((seller) => (
                        <tr
                          key={seller.userId ?? "sin-vendedor"}
                          className="text-dash-soft transition-colors hover:bg-dash-hover [&:last-child>td]:border-b-0"
                        >
                          <td className={TD_CLASS}>
                            <span className="flex min-w-0 items-center gap-2.5">
                              <DashAvatar
                                name={seller.name}
                                tone={seller.userId ? "person" : "neutral"}
                                toneKey={seller.userId}
                                size="sm"
                              />
                              <span className="truncate font-k-display font-bold tracking-[-0.01em] text-dash-ink">
                                {seller.name}
                              </span>
                            </span>
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS, "text-dash-ink")}>{seller.entered}</td>
                          <td className={cn(TD_CLASS, NUM_CLASS, "whitespace-nowrap")}>
                            {formatHours(seller.medianFirstContactHours)}
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS, seller.won ? "font-semibold text-tint-green-fg" : "")}>
                            {seller.won}
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS)}>{formatRate(seller.winRate)}</td>
                          <td className={cn(TD_CLASS, NUM_CLASS, seller.stalled ? STALLED_TEXT_CLASS : "")}>
                            {seller.stalled}
                          </td>
                          <td className={cn(TD_CLASS, NUM_CLASS)}>{seller.activities}</td>
                          <td className={cn(TD_CLASS, NUM_CLASS)}>{seller.whatsappSent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Group>
          ) : null}

          <div data-tour="analytics-stalled">
            <Group
              title="Tratos estancados"
              help={HELP.stalledList}
              icon={HourglassIcon}
              tone={a.stalledDeals.length > 0 ? "amber" : "gray"}
            >
              {a.stalledDeals.length === 0 ? (
                <p className="text-sm text-dash-faint">
                  Ningún trato lleva más de 14 días sin moverse. ¡Bien!
                </p>
              ) : (
                <ul className={cn(CARD_CLASS, "flex flex-col divide-y divide-dash-line p-1.5")}>
                  {a.stalledDeals.map((deal, index) => {
                    const content = (
                      <>
                        <span className="min-w-0">
                          <span className="block truncate font-k-display font-bold tracking-[-0.01em] text-dash-ink">
                            {deal.leadName}
                          </span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-dash-muted">
                            <PipelineStatusDot status={deal.stage} variant="pill" size="sm" label={stageLabel(deal.stage)} />
                            <span className="font-k-mono text-[0.72rem] text-tint-amber-fg">
                              {deal.days} días sin moverse
                            </span>
                            {deal.sellerName ? (
                              <span className="inline-flex min-w-0 items-center gap-1.5">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "inline-grid size-5 shrink-0 place-items-center rounded-full font-k-display text-[0.55rem] font-bold",
                                    // Same tint as the seller's row in "Tu equipo" (keyed by user id when known).
                                    TONE_TILE_CLASS[
                                      personTone(
                                        a.sellers.find((seller) => seller.name === deal.sellerName)?.userId ??
                                          deal.sellerName,
                                      )
                                    ],
                                  )}
                                >
                                  {initialsOf(deal.sellerName)}
                                </span>
                                <span className="truncate">{deal.sellerName}</span>
                              </span>
                            ) : null}
                          </span>
                        </span>
                        <HugeiconsIcon
                          icon={ArrowRight01Icon}
                          size={16}
                          className="shrink-0 text-dash-faint"
                        />
                      </>
                    );
                    return (
                      <li key={`${deal.businessLeadId ?? "lead"}-${index}`}>
                        {deal.businessLeadId ? (
                          <Link href={Routes.panelLead(deal.businessLeadId)} className={ROW_LINK_CLASS}>
                            {content}
                          </Link>
                        ) : (
                          <div className="flex min-h-11 items-center justify-between gap-3 px-2 py-2.5">
                            {content}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Group>
          </div>
        </>
      )}
    </div>
  );
}
