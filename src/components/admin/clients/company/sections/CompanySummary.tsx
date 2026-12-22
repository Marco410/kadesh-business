"use client";

import { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  AiMagicIcon,
  Alert02Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Coins01Icon,
  Download01Icon,
  Invoice01Icon,
  MapsSearchIcon,
  Analytics01Icon,
  UserGroupIcon,
  UserMultipleIcon,
  WhatsappIcon,
  WorkflowSquare03Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { PipelineBars } from "kadesh/components/panel/dashboard";
import { ColumnBars, ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import ActivityTimeline from "../../../activity/ActivityTimeline";
import { useActivityFeed } from "../../../activity/useActivityFeed";
import { CLIENT_SECTIONS, PANEL_SECTION_LABELS } from "../../../constants";
import {
  AdminErrorState,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  formatCredits,
} from "../../../ui";
import { HAIRLINE_LIST_CLASS, LABEL_CLASS } from "../../clientsStyles";
import type { AdminCompanyInsights, AdminCompanyProfile } from "../../clients-queries";
import TrendsCard from "./TrendsCard";
import CompanyHealthCard from "../../../analytics/CompanyHealthCard";
import CompanyVelocityCard from "../../../analytics/CompanyVelocityCard";
import {
  daysSince,
  daysUntil,
  formatMinutes,
  pipelineLabel,
  sortByPipeline,
  weeklyBuckets,
} from "../format";

type Alert = { tone: "danger" | "warning"; text: string };

/** Lo que el admin tiene que ver primero al abrir una empresa. */
function buildAlerts(company: AdminCompanyProfile, insights: AdminCompanyInsights | null): Alert[] {
  const alerts: Alert[] = [];
  const sub = company.subscriptions[0];
  if (sub?.status === "past_due") alerts.push({ tone: "danger", text: "El pago está vencido." });
  if (sub?.status === "unpaid") alerts.push({ tone: "danger", text: "La suscripción no está pagada." });
  if (sub?.status === "trialing") {
    const left = daysUntil(sub.currentPeriodEnd);
    if (left != null && left < 0) {
      alerts.push({
        tone: "danger",
        text: `La prueba terminó el ${formatDateShort(sub.currentPeriodEnd, false)} y no ha pagado.`,
      });
    } else if (left != null && left <= 3) {
      alerts.push({
        tone: "warning",
        text: `La prueba vence en ${left} día${left === 1 ? "" : "s"}.`,
      });
    }
  }
  if (!sub) alerts.push({ tone: "warning", text: "No tiene suscripción." });

  const period = company.creditPeriods[0];
  const total =
    (period?.planAllowance ?? sub?.planLeadLimit ?? 0) +
    (period?.bonusAllowance ?? company.purchasedBonusCredits ?? 0);
  if (total > 0 && (period?.used ?? 0) >= total) {
    alerts.push({ tone: "warning", text: "Ya no le quedan créditos este mes." });
  }

  if (insights) {
    if (insights.extraction.failed > 0) {
      alerts.push({
        tone: "warning",
        text: `${insights.extraction.failed} extracción${insights.extraction.failed === 1 ? "" : "es"} con error en ${insights.days} días.`,
      });
    }
    if (insights.checkoutFailures > 0) {
      alerts.push({
        tone: "warning",
        text: `${insights.checkoutFailures} intento${insights.checkoutFailures === 1 ? "" : "s"} de pago sin completar.`,
      });
    }
    if (insights.whatsapp.failed > 0) {
      alerts.push({
        tone: "warning",
        text: `${insights.whatsapp.failed} WhatsApp no enviado${insights.whatsapp.failed === 1 ? "" : "s"}.`,
      });
    }
    if (insights.appErrors > 0) {
      alerts.push({
        tone: "warning",
        text: `${insights.appErrors} error${insights.appErrors === 1 ? "" : "es"} en el panel en ${insights.days} días (ver Actividad → Errores).`,
      });
    }
    if (insights.calendarLastError) {
      alerts.push({ tone: "warning", text: `Google Calendar: ${insights.calendarLastError}` });
    }
    if (insights.followUpsOverdue > 0) {
      alerts.push({
        tone: "warning",
        text: `${insights.followUpsOverdue} seguimiento${insights.followUpsOverdue === 1 ? "" : "s"} vencido${insights.followUpsOverdue === 1 ? "" : "s"}.`,
      });
    }
    const idle = daysSince(insights.lastActivityAt);
    if (idle == null) {
      alerts.push({ tone: "warning", text: "Nadie del equipo ha hecho nada todavía." });
    } else if (idle >= 14) {
      alerts.push({ tone: "warning", text: `Sin actividad desde hace ${idle} días.` });
    }
  }
  return alerts;
}

function RankList({
  title,
  rows,
  empty,
  labels,
}: {
  title: string;
  rows: Array<{ key: string; count: number }>;
  empty: string;
  labels?: Record<string, string>;
}) {
  return (
    <div className="min-w-0">
      <h4 className={LABEL_CLASS}>{title}</h4>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-dash-faint">{empty}</p>
      ) : (
        <ol className={cn(HAIRLINE_LIST_CLASS, "mt-1.5")}>
          {rows.slice(0, 5).map((row) => (
            <li key={row.key} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 truncate text-dash-ink">
                {labels?.[row.key] ?? row.key}
              </span>
              <span className="shrink-0 font-k-display font-semibold tabular-nums text-dash-ink">
                {formatCredits(row.count)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Cómo usan el panel (latido y eventos de navegación, Fase 2). */
function PanelUsageCard({ insights }: { insights: AdminCompanyInsights }) {
  const { usage, days, team } = insights;
  return (
    <AdminSectionCard
      title="Cómo usan el panel"
      description={`Tiempo con el panel abierto y qué abren, últimos ${days} días.`}
      icon={Clock01Icon}
      tone="teal"
    >
      <AdminStatStrip inset columns="grid-cols-2 lg:grid-cols-4" ariaLabel="Uso del panel">
        <AdminStatTile bare icon={Clock01Icon} iconTone="teal" label="Tiempo activo" value={formatMinutes(usage.activeMinutes)} />
        <AdminStatTile
          bare
          icon={UserMultipleIcon}
          iconTone="violet"
          label="Personas que entraron"
          value={`${usage.activeUsers} / ${team.length}`}
        />
        <AdminStatTile
          bare
          icon={ArrowUpRight01Icon}
          iconTone="green"
          label="Clics en mejorar plan"
          value={formatCredits(usage.upgradeClicks)}
          tone={usage.upgradeClicks > 0 ? "warning" : "default"}
          hint={usage.upgradeClicks > 0 ? "Oportunidad de venta" : undefined}
        />
        <AdminStatTile bare icon={Download01Icon} iconTone="gray" label="Exportaciones" value={formatCredits(usage.exports)} />
      </AdminStatStrip>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <RankList
          title="Secciones que más abren"
          rows={usage.topSections}
          labels={PANEL_SECTION_LABELS}
          empty="Todavía no hay visitas registradas."
        />
        <RankList
          title="Módulos bloqueados que vieron"
          rows={usage.lockedFeatures}
          empty="No han chocado con módulos fuera de su plan."
        />
      </div>
    </AdminSectionCard>
  );
}

export default function CompanySummary({
  company,
  insights,
  insightsError,
  onOpenSection,
}: {
  company: AdminCompanyProfile;
  insights: AdminCompanyInsights | null;
  insightsError: boolean;
  onOpenSection: (section: string) => void;
}) {
  const alerts = useMemo(() => buildAlerts(company, insights), [company, insights]);
  const feedInput = useMemo(() => ({ companyId: company.id, take: 8 }), [company.id]);
  const feed = useActivityFeed(feedInput);

  const pipelineBars = useMemo(
    () =>
      sortByPipeline(insights?.pipeline ?? []).map((row) => ({
        status: row.key,
        label: pipelineLabel(row.key),
        count: row.count,
        value: 0,
      })),
    [insights?.pipeline],
  );
  // Últimas 4 semanas completas: con 30 días la primera barra quedaba de 2 días.
  const creditWeeks = useMemo(
    () => weeklyBuckets((insights?.creditsByDay ?? []).slice(-28)),
    [insights?.creditsByDay],
  );
  const creditsSpent = (insights?.creditsByDay ?? []).reduce((sum, d) => sum + d.value, 0);
  const activities = (insights?.activitiesByType ?? []).reduce((sum, r) => sum + r.count, 0);
  const quotations = (insights?.quotationsByStatus ?? []).reduce((sum, r) => sum + r.count, 0);
  const days = insights?.days ?? 30;

  return (
    <div className="flex flex-col gap-4">
      <AdminSectionCard
        title="Alertas"
        icon={Alert02Icon}
        tone={alerts.some((a) => a.tone === "danger") ? "red" : alerts.length ? "amber" : "green"}
      >
        {alerts.length === 0 ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-tint-green-fg">
            <ToneIcon icon={CheckmarkCircle02Icon} tone="green" />
            Todo en orden: plan al corriente y con actividad reciente.
          </p>
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {alerts.map((alert) => (
              <li key={alert.text} className="flex items-center gap-3 py-2.5 text-sm text-dash-ink">
                <ToneIcon icon={Alert02Icon} tone={alert.tone === "danger" ? "red" : "amber"} />
                <span className="min-w-0 leading-snug">{alert.text}</span>
              </li>
            ))}
          </ul>
        )}
      </AdminSectionCard>

      <CompanyHealthCard companyId={company.id} />

      {insightsError ? (
        <AdminErrorState message="No se pudieron cargar las métricas de uso." />
      ) : (
        <AdminSectionCard
          title={`Uso en los últimos ${days} días`}
          description="Toca un número para ver el detalle."
          icon={Analytics01Icon}
          tone="blue"
        >
          <AdminStatStrip inset columns="grid-cols-2 lg:grid-cols-4" ariaLabel={`Uso en los últimos ${days} días`}>
            <AdminStatTile
              bare
              icon={UserGroupIcon}
              iconTone="blue"
              label="Leads"
              value={insights ? formatCredits(insights.leadsTotal) : "—"}
              hint={insights?.leadsWithoutOwner ? `${insights.leadsWithoutOwner} sin vendedor` : undefined}
              onClick={() => onOpenSection(CLIENT_SECTIONS.CRM)}
            />
            <AdminStatTile
              bare
              icon={MapsSearchIcon}
              iconTone="orange"
              label="Extracciones"
              value={insights ? formatCredits(insights.extraction.runs) : "—"}
              hint={insights ? `${formatCredits(insights.extraction.created)} leads nuevos` : undefined}
              tone={insights?.extraction.failed ? "warning" : "default"}
              onClick={() => onOpenSection(CLIENT_SECTIONS.USAGE)}
            />
            <AdminStatTile
              bare
              icon={Coins01Icon}
              iconTone="orange"
              label="Créditos gastados"
              value={insights ? formatCredits(creditsSpent) : "—"}
              onClick={() => onOpenSection(CLIENT_SECTIONS.USAGE)}
            />
            <AdminStatTile
              bare
              icon={AiMagicIcon}
              iconTone="violet"
              label="Llamadas a IA"
              value={insights ? formatCredits(insights.ai.calls) : "—"}
              hint={insights?.ai.credits ? `${formatCredits(insights.ai.credits)} créditos` : undefined}
              onClick={() => onOpenSection(CLIENT_SECTIONS.USAGE)}
            />
            <AdminStatTile
              bare
              icon={Calendar03Icon}
              iconTone="blue"
              label="Actividades CRM"
              value={insights ? formatCredits(activities) : "—"}
              hint={
                insights?.followUpsPending
                  ? `${insights.followUpsPending} seguimientos pendientes`
                  : undefined
              }
              onClick={() => onOpenSection(CLIENT_SECTIONS.CRM)}
            />
            <AdminStatTile
              bare
              icon={Invoice01Icon}
              iconTone="amber"
              label="Cotizaciones"
              value={insights ? formatCredits(quotations) : "—"}
              onClick={() => onOpenSection(CLIENT_SECTIONS.CRM)}
            />
            <AdminStatTile
              bare
              icon={WhatsappIcon}
              iconTone="green"
              label="WhatsApp enviados"
              value={insights ? formatCredits(insights.whatsapp.outbound) : "—"}
              hint={insights?.whatsapp.inbound ? `${formatCredits(insights.whatsapp.inbound)} recibidos` : undefined}
              onClick={() => onOpenSection(CLIENT_SECTIONS.INTEGRATIONS)}
            />
            <AdminStatTile
              bare
              icon={UserMultipleIcon}
              iconTone="teal"
              label="Equipo activo"
              value={
                insights
                  ? `${insights.team.filter((m) => m.lastActivityAt || m.activeDays > 0).length} / ${insights.team.length}`
                  : "—"
              }
              hint="con actividad en el periodo"
              onClick={() => onOpenSection(CLIENT_SECTIONS.TEAM)}
            />
          </AdminStatStrip>
        </AdminSectionCard>
      )}

      {insights?.usage.ready ? <PanelUsageCard insights={insights} /> : null}

      <TrendsCard companyId={company.id} />

      <CompanyVelocityCard companyId={company.id} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AdminSectionCard
          title="Pipeline"
          description="Leads de esta empresa por etapa."
          icon={WorkflowSquare03Icon}
          tone="blue"
        >
          <PipelineBars bars={pipelineBars} variant="tinted" />
        </AdminSectionCard>
        <AdminSectionCard
          title="Créditos gastados por semana"
          description="Últimas 4 semanas · extracción + IA."
          icon={Coins01Icon}
          tone="orange"
        >
          <ColumnBars
            points={creditWeeks.map((bar) => ({ key: bar.weekStart, label: bar.label, value: bar.count }))}
            ariaLabel="Créditos gastados por semana"
            unitLabel="créditos"
            heightClass="h-40"
            flat
            barClass="bg-tint-orange"
            peakClass="bg-tint-orange-fg"
          />
        </AdminSectionCard>
      </div>

      <AdminSectionCard
        title="Actividad reciente"
        icon={Activity01Icon}
        tone="blue"
        action={
          <button
            type="button"
            onClick={() => onOpenSection(CLIENT_SECTIONS.ACTIVITY)}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-sm font-medium text-dash-soft transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`}
          >
            Ver toda
            <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
          </button>
        }
      >
        <ActivityTimeline
          items={feed.items}
          loading={feed.loading}
          error={feed.error}
          hasMore={false}
          loadingMore={false}
          onLoadMore={feed.loadMore}
          showCompany={false}
          bare
        />
      </AdminSectionCard>
    </div>
  );
}
