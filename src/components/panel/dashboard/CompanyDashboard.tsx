"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlarmClockIcon,
  Alert02Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  CalendarIcon,
  ChampionIcon,
  Chart01Icon,
  ChartIncreaseIcon,
  DashboardSquare01Icon,
  FileAttachmentIcon,
  FileIcon,
  FlashIcon,
  FolderIcon,
  Globe02Icon,
  Location01Icon,
  PercentCircleIcon,
  PresentationBarChart01Icon,
  SparklesIcon,
  Tag01Icon,
  UserAdd01Icon,
  UserGroupIcon,
  UserIcon,
  UserMultiple02Icon,
  UserRemove01Icon,
  Wallet01Icon,
  WorkIcon,
  ZapIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import {
  DashAvatar,
  TONE_TEXT_CLASS,
  TONE_TILE_CLASS,
  ToneIcon,
  type AppTone,
} from "kadesh/components/app-shell";
import { ReferralLinkSection } from "kadesh/components/home";
import EmptyCompanySection from "kadesh/components/profile/sales/EmptyCompanySection";
import { PipelineStatusDot } from "kadesh/components/profile/sales/PipelineStatusDot";
import { KADESH_URIM_AI_NAME } from "kadesh/components/profile/ai/constants";
import { InfoTooltip } from "kadesh/components/shared";
import { QUOTATION_STATUS_OPTIONS } from "kadesh/constants/constans";
import { Routes } from "kadesh/core/routes";
import { formatCurrency } from "kadesh/utils/format-currency";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import {
  canAccessNavTab,
  type NavAccessContext,
} from "kadesh/components/profile/usuarios/can";
import { useUser } from "kadesh/utils/UserContext";
import type { SubscriptionData } from "kadesh/components/profile/sales/queries";
import { PipelineBars, ShareBars, WeeklyBars } from "./charts";
import { DailyDigestCard } from "./DailyDigestCard";
import { useCompanyDashboard } from "./useCompanyDashboard";
import type { DashboardStats } from "./aggregate";
import {
  FOCUS_RING_CLASS,
  FOLLOW_UP_TONE,
  GHOST_BUTTON_CLASS,
  KPI_VALUE_CLASS,
  META_CLASS,
  PAGE_TITLE_CLASS,
  PANEL_CLASS,
  PANEL_TITLE_CLASS,
  PRIMARY_BUTTON_CLASS,
  PROJECT_TONE,
  QUICK_LINK_CLASS,
  QUOTATION_TONE,
  ROW_LINK_CLASS,
  TONE_CHIP_CLASS,
} from "./dashboardStyles";

type CompanyDashboardProps = {
  userId: string;
  userName: string;
  companyId: string | null;
  hasCompanyWideLeadScope: boolean;
  isAdminCompany: boolean;
  hasVendedorRole: boolean;
  canManageAi: boolean;
  hasAdminRole: boolean;
  subscription: SubscriptionData | null;
  referralCode: string;
  bank: string | null | undefined;
  clabe: string | null | undefined;
  cardNumber: string | null | undefined;
  onCompanyCreated: () => Promise<unknown>;
};

const QUOTATION_STATUS_LABEL: Record<string, string> = Object.fromEntries(
  QUOTATION_STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

/** Muted text link in a card head ("Ver todo"). */
const HEAD_LINK_CLASS = `inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-sm font-medium text-dash-soft transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`;

/** Dividers per KPI cell: phone grid 2 / 1 (full width, the currency value) / 2; one row from xl. */
const KPI_CELL_BORDERS = [
  "border-r border-b xl:border-b-0",
  "border-b xl:border-b-0 xl:border-r",
  "col-span-2 border-b xl:col-span-1 xl:border-b-0 xl:border-r",
  "border-r",
  "",
] as const;

function formatPct(value: number | null): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(0)}%`;
}

/** Color layer: tinted status chip (soft tone background, fg text, currentColor dot). */
function ToneChip({ tone, children }: { tone: AppTone; children: React.ReactNode }) {
  return (
    <span className={cn(TONE_CHIP_CLASS, TONE_TILE_CLASS[tone])}>
      <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
      <span className="truncate">{children}</span>
    </span>
  );
}

/** Page header: mono date line, big greeting, scope line. Sits on the canvas, no card. */
function DashboardGreeting({
  firstName,
  todayLabel,
  subline,
  children,
}: {
  firstName: string;
  todayLabel: string;
  subline?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="pt-1">
      <p className={cn(META_CLASS, "text-[0.7rem]")}>{todayLabel}</p>
      <div className="mt-2.5 flex items-center gap-3 sm:gap-3.5">
        {/* Color layer: Inicio's sidebar tone (gray) and icon; orange stays for the primary action. */}
        <ToneIcon icon={DashboardSquare01Icon} tone="gray" size="page" />
        <h2 className={cn(PAGE_TITLE_CLASS, "min-w-0")}>Hola, {firstName}.</h2>
      </div>
      {subline ? (
        <p className="mt-2.5 text-sm text-dash-muted">{subline}</p>
      ) : null}
      {children}
    </header>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-28 rounded-[20px] border border-dash-line dash-shimmer" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="h-64 rounded-[20px] border border-dash-line dash-shimmer lg:col-span-3" />
        <div className="h-64 rounded-[20px] border border-dash-line dash-shimmer lg:col-span-2" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-52 rounded-[20px] border border-dash-line dash-shimmer" />
        <div className="h-52 rounded-[20px] border border-dash-line dash-shimmer" />
      </div>
    </div>
  );
}

function KpiCell({
  label,
  value,
  hint,
  delta,
  href,
  icon,
  tone,
  toneValue = false,
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: { value: number; suffix: string } | null;
  href?: string;
  /** Color layer: 26px tinted tile next to the label. */
  icon: IconSvgElement;
  tone: AppTone;
  /** Numeral in the tone's color (won deals). */
  toneValue?: boolean;
}) {
  const deltaPositive = (delta?.value ?? 0) >= 0;
  const labelRow = (
    <span className={cn(META_CLASS, "flex items-center gap-1 text-[0.64rem]")}>
      <ToneIcon icon={icon} tone={tone} className="mr-1" />
      <span className="min-w-0">{label}</span>
      {hint ? (
        <InfoTooltip
          text={hint}
          className="shrink-0 normal-case tracking-normal [&_svg]:size-3.5"
        />
      ) : null}
    </span>
  );
  const body = (
    <>
      <span
        className={cn(KPI_VALUE_CLASS, "mt-2 block truncate", toneValue && TONE_TEXT_CLASS[tone])}
        title={value}
      >
        {value}
      </span>
      {delta !== undefined ? (
        delta == null || delta.value === 0 ? (
          <span className="mt-1.5 block text-xs text-dash-muted">
            vs. mes anterior
          </span>
        ) : (
          <span
            className={cn(
              "mt-1.5 flex items-center gap-0.5 text-xs font-medium tabular-nums",
              deltaPositive
                ? "text-[#1f7a43] dark:text-[#4ade80]"
                : "text-[#c0392b] dark:text-[#ff7b6b]",
            )}
          >
            <HugeiconsIcon
              icon={deltaPositive ? ArrowUp01Icon : ArrowDown01Icon}
              size={12}
            />
            {deltaPositive ? "+" : ""}
            {delta.value.toFixed(0)}
            {delta.suffix}
          </span>
        )
      ) : null}
    </>
  );

  return (
    <>
      {labelRow}
      {href ? (
        <Link
          href={href}
          className={cn(
            "-mx-1 block rounded-lg px-1 transition-colors hover:bg-dash-hover",
            FOCUS_RING_CLASS,
          )}
        >
          {body}
        </Link>
      ) : (
        body
      )}
    </>
  );
}

function SectionHead({
  title,
  href,
  hrefLabel,
  icon,
  tone,
}: {
  title: string;
  href?: string;
  hrefLabel?: string;
  /** Color layer: 22px tinted tile before the mono title, tone by the card's subject. */
  icon: IconSvgElement;
  tone: AppTone;
}) {
  return (
    <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
      <h3 className={cn(PANEL_TITLE_CLASS, "flex min-w-0 items-center gap-2")}>
        <ToneIcon icon={icon} tone={tone} size="card" />
        {title}
      </h3>
      {href ? (
        <Link href={href} className={HEAD_LINK_CLASS}>
          {hrefLabel ?? "Ver todo"}
          <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
        </Link>
      ) : null}
    </div>
  );
}

function QuickActions({ navCtx }: { navCtx: NavAccessContext }) {
  const { user } = useUser();
  const canTab = (tab: string) => canAccessNavTab(user, tab, navCtx);

  type Action = {
    label: string;
    href: string;
    icon: typeof UserIcon;
    ai?: boolean;
  };

  const actions: Action[] = [
    ...(canTab("profile")
      ? [{ label: "Editar perfil", href: Routes.panelProfile, icon: UserIcon }]
      : []),
    { label: "Novedades", href: Routes.novedades, icon: FlashIcon },
    ...(canTab("ai")
      ? [
          {
            label: KADESH_URIM_AI_NAME,
            href: Routes.panelAi,
            icon: SparklesIcon,
            ai: true,
          },
        ]
      : []),
    ...(canTab("clientes")
      ? [
          {
            label: "Ver clientes",
            href: `${Routes.panel}?tab=clientes`,
            icon: Chart01Icon,
          },
          {
            label: "Planes",
            href: Routes.panelPlans,
            icon: FileAttachmentIcon,
          },
        ]
      : []),
    ...(canTab("cotizaciones")
      ? [
          {
            label: "Cotizaciones",
            href: `${Routes.panel}?tab=cotizaciones`,
            icon: FileIcon,
          },
        ]
      : []),
    ...(canTab("proyectos")
      ? [
          {
            label: "Proyectos",
            href: `${Routes.panel}?tab=proyectos`,
            icon: FolderIcon,
          },
        ]
      : []),
    ...(canTab("calendar")
      ? [
          {
            label: "Calendario",
            href: `${Routes.panel}?tab=calendar`,
            icon: CalendarIcon,
          },
        ]
      : []),
    ...(canTab("workspaces")
      ? [
          {
            label: "Espacios",
            href: `${Routes.panel}?tab=workspaces`,
            icon: WorkIcon,
          },
        ]
      : []),
    ...(canTab("usuarios")
      ? [
          {
            label: "Usuarios",
            href: `${Routes.panel}?tab=usuarios`,
            icon: UserMultiple02Icon,
          },
        ]
      : []),
  ];

  return (
    <nav aria-label="Accesos rápidos" className="mt-5">
      <ul className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <li key={action.href}>
            <Link href={action.href} className={QUICK_LINK_CLASS}>
              <span className={action.ai ? "ai-urim-icon" : "text-dash-muted"}>
                <HugeiconsIcon icon={action.icon} size={16} />
              </span>
              {action.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function AttentionList({
  stats,
  navCtx,
}: {
  stats: DashboardStats;
  navCtx: NavAccessContext;
}) {
  const { user } = useUser();
  const items: Array<{
    label: string;
    detail: string;
    href: string;
    icon: IconSvgElement;
    tone: AppTone;
  }> = [];

  if (
    stats.overdueFollowUpsCount > 0 &&
    canAccessNavTab(user, "calendar", navCtx)
  ) {
    items.push({
      label: `${stats.overdueFollowUpsCount} seguimientos vencidos`,
      detail: "Hay clientes esperando el siguiente contacto.",
      href: `${Routes.panel}?tab=calendar`,
      icon: AlarmClockIcon,
      tone: "red",
    });
  }
  if (
    stats.unassignedLeads > 0 &&
    canAccessNavTab(user, "clientes", navCtx)
  ) {
    items.push({
      label: `${stats.unassignedLeads} clientes sin vendedor`,
      detail: "Asígnarlos para que no se enfríen en el pipeline.",
      href: `${Routes.panel}?tab=clientes`,
      icon: UserRemove01Icon,
      tone: "amber",
    });
  }
  if (
    stats.expiringQuotations.length > 0 &&
    canAccessNavTab(user, "cotizaciones", navCtx)
  ) {
    items.push({
      label: `${stats.expiringQuotations.length} cotizaciones por vencer`,
      detail: "Vigencia en los próximos 7 días.",
      href: `${Routes.panel}?tab=cotizaciones`,
      icon: FileIcon,
      tone: "amber",
    });
  }

  if (items.length === 0) return null;

  return (
    <section className={PANEL_CLASS}>
      <h3 className={cn(PANEL_TITLE_CLASS, "mb-2 flex items-center gap-2")}>
        <ToneIcon icon={Alert02Icon} tone="red" size="card" />
        Requiere atención
      </h3>
      <ul className="divide-y divide-dash-line">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className={cn(
                "group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-dash-hover",
                FOCUS_RING_CLASS,
              )}
            >
              <ToneIcon icon={item.icon} tone={item.tone} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-dash-ink">
                  {item.label}
                </span>
                <span className="block text-sm text-dash-muted">
                  {item.detail}
                </span>
              </span>
              <span className="shrink-0 text-dash-muted transition-colors group-hover:text-dash-ink">
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CompanyDashboard({
  userId,
  userName,
  companyId,
  hasCompanyWideLeadScope,
  isAdminCompany,
  hasVendedorRole,
  canManageAi,
  hasAdminRole,
  subscription,
  referralCode,
  bank,
  clabe,
  cardNumber,
  onCompanyCreated,
}: CompanyDashboardProps) {
  const { user } = useUser();
  const navCtx: NavAccessContext = {
    hasVendedorRole,
    isAdminCompany,
    canManageAi,
  };
  const canClientes = canAccessNavTab(user, "clientes", navCtx);
  const canCalendar = canAccessNavTab(user, "calendar", navCtx);
  const canCotizaciones = canAccessNavTab(user, "cotizaciones", navCtx);
  const canProyectos = canAccessNavTab(user, "proyectos", navCtx);
  const canVendedores = canAccessNavTab(user, "vendedores", navCtx);

  const firstName = userName?.split(/\s+/)[0] || "Usuario";
  const todayLabel = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const { stats, loading, error, refetch, team, credits } = useCompanyDashboard(
    {
      companyId,
      userId,
      hasCompanyWideLeadScope,
      isAdminCompany,
    },
  );

  if (!companyId) {
    return (
      <div className="space-y-6">
        <DashboardGreeting
          firstName={firstName}
          todayLabel={todayLabel}
          subline="Crea tu empresa para ver el pulso de tus clientes, pipeline y cotizaciones."
        />
        <EmptyCompanySection
          userId={userId}
          onSuccess={async () => {
            await onCompanyCreated();
          }}
        />
      </div>
    );
  }

  const digestCard = (
    <DailyDigestCard
      companyId={companyId}
      navCtx={navCtx}
      canManageAi={canManageAi}
      isCompanyWide={hasCompanyWideLeadScope}
      remainingQuota={credits.remainingQuota}
      onGenerated={() => void credits.refetch()}
    />
  );

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <DashboardGreeting firstName={firstName} todayLabel={todayLabel} />
        <div className="space-y-4">
          {digestCard}
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        {digestCard}
        <div className={PANEL_CLASS}>
          <h2 className="font-k-display text-xl font-bold leading-tight tracking-[-0.015em] text-dash-ink">
            No se pudo cargar el dashboard
          </h2>
          <p className="mt-1 text-sm text-dash-muted">
            Revisa tu conexión e inténtalo de nuevo.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className={cn(PRIMARY_BUTTON_CLASS, "mt-4")}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const remainingQuota = credits.remainingQuota;
  const leadLimit = credits.leadLimit;
  const planName = subscription?.planName ?? stats.planName ?? "Sin plan";
  const scopeLabel = hasCompanyWideLeadScope
    ? stats.companyName || "Tu empresa"
    : "Tus clientes asignados";

  const kpis: Array<React.ComponentProps<typeof KpiCell>> = [
    {
      label: "Clientes",
      value: stats.leadsCount.toLocaleString("es-MX"),
      hint: "Leads de la empresa en el alcance actual.",
      href: canClientes ? `${Routes.panel}?tab=clientes` : undefined,
      icon: Chart01Icon,
      tone: "blue",
    },
    {
      label: "Nuevos este mes",
      value: stats.leadsThisMonth.toLocaleString("es-MX"),
      hint: `El mes pasado: ${stats.leadsLastMonth}.`,
      delta:
        stats.leadsMonthDeltaPct == null
          ? null
          : { value: stats.leadsMonthDeltaPct, suffix: "%" },
      icon: UserAdd01Icon,
      tone: "teal",
    },
    {
      label: "Pipeline abierto",
      value: formatCurrency(stats.openPipelineValue),
      hint: "Suma del valor estimado en etapas abiertas (sin cerrados ni descartados).",
      icon: Wallet01Icon,
      tone: "violet",
    },
    {
      label: "Cerrados ganados",
      value: stats.wonLeads.toLocaleString("es-MX"),
      hint: "Clientes en etapa Cerrado Ganado.",
      icon: ChampionIcon,
      tone: "green",
      toneValue: true,
    },
    {
      label: "Tasa de cierre",
      value: formatPct(stats.closeRate),
      hint: "Ganados entre ganados + perdidos. La conversión sobre el total de leads es otra métrica.",
      icon: PercentCircleIcon,
      tone: "amber",
    },
  ];

  // Color layer: a small dot in the figure's tone; won value in green, overdue in red when > 0.
  const secondary: Array<{ label: string; value: string; tone: AppTone; toneValue?: boolean }> = [
    { label: "Contactados", value: stats.contactedLeads.toLocaleString("es-MX"), tone: "blue" },
    { label: "Conversión", value: formatPct(stats.conversionRate), tone: "amber" },
    {
      label: "Valor ganado",
      value: formatCurrency(stats.wonPipelineValue),
      tone: "green",
      toneValue: stats.wonPipelineValue > 0,
    },
    {
      label: "Seguimientos vencidos",
      value: stats.overdueFollowUpsCount.toLocaleString("es-MX"),
      tone: "red",
      toneValue: stats.overdueFollowUpsCount > 0,
    },
  ];

  const agenda = [
    ...stats.followUpsOverdue.map((task) => ({ task, tone: "vencido" as const })),
    ...stats.followUpsToday.map((task) => ({ task, tone: "hoy" as const })),
    ...stats.followUpsUpcoming.map((task) => ({ task, tone: "próximo" as const })),
  ];

  return (
    <div className="space-y-6">
      <DashboardGreeting
        firstName={firstName}
        todayLabel={todayLabel}
        subline={`${scopeLabel}${planName ? ` · ${planName}` : ""}`}
      >
        <QuickActions navCtx={navCtx} />
      </DashboardGreeting>

      <div className="space-y-4">
        {digestCard}

        {/* One bordered strip: 2 + 1 (the money cell, full width) + 2 on phones, 5 across from xl. */}
        <section
          aria-label="Resumen del negocio"
          className="rounded-[20px] border border-dash-line bg-dash-surface"
        >
          <div className="grid grid-cols-2 xl:grid-cols-5">
            {kpis.map((kpi, index) => (
              <div
                key={kpi.label}
                className={cn(
                  "relative min-w-0 border-dash-line px-4 py-4 hover:z-10 focus-within:z-10 sm:px-[18px]",
                  KPI_CELL_BORDERS[index],
                )}
              >
                <KpiCell {...kpi} />
              </div>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-dash-line px-4 py-3.5 sm:px-[18px] lg:grid-cols-4">
            {secondary.map((item) => (
              <div key={item.label} className="min-w-0">
                <dt className={cn(META_CLASS, "flex items-center gap-1.5 text-[0.62rem]")}>
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 shrink-0 rounded-full bg-current", TONE_TEXT_CLASS[item.tone])}
                  />
                  <span className="truncate">{item.label}</span>
                </dt>
                <dd
                  className={cn(
                    "mt-0.5 truncate font-k-display text-base font-semibold tabular-nums tracking-[-0.01em]",
                    item.toneValue ? TONE_TEXT_CLASS[item.tone] : "text-dash-ink",
                  )}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <AttentionList stats={stats} navCtx={navCtx} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <section className={cn(PANEL_CLASS, "lg:col-span-3")}>
            <SectionHead
              title="Pipeline comercial"
              href={canClientes ? `${Routes.panel}?tab=clientes` : undefined}
              hrefLabel="Ir a clientes"
              icon={PresentationBarChart01Icon}
              tone="violet"
            />
            {stats.pipelineTruncated ? (
              <p className="mb-3 text-sm text-dash-muted">
                Mostrando una muestra de{" "}
                {stats.pipelineBars.reduce((s, b) => s + b.count, 0)} de{" "}
                {stats.pipelineCount} estados.
              </p>
            ) : null}
            <PipelineBars bars={stats.pipelineBars} variant="tinted" />
          </section>
          <section className={cn(PANEL_CLASS, "lg:col-span-2")}>
            <SectionHead title="Altas por semana" icon={ChartIncreaseIcon} tone="teal" />
            <WeeklyBars bars={stats.weeklyBars} tone="teal" />
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className={PANEL_CLASS}>
            <SectionHead
              title="Agenda de seguimientos"
              href={canCalendar ? `${Routes.panel}?tab=calendar` : undefined}
              icon={CalendarIcon}
              tone="red"
            />
            {agenda.length === 0 ? (
              <p className="text-sm text-dash-muted">
                No hay seguimientos pendientes en los próximos 7 días. Programa el
                siguiente contacto desde el cliente.
              </p>
            ) : (
              <ul className="divide-y divide-dash-line">
                {agenda.slice(0, 8).map(({ task, tone }) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      {task.businessLead && canClientes ? (
                        <Link
                          href={Routes.panelLead(task.businessLead.id)}
                          className={ROW_LINK_CLASS}
                        >
                          {task.businessLead.businessName}
                        </Link>
                      ) : (
                        <p className="truncate text-[0.95rem] font-medium text-dash-ink">
                          {task.businessLead?.businessName ?? "Seguimiento"}
                        </p>
                      )}
                      <p className="mt-0.5 truncate text-sm text-dash-muted">
                        {formatDateShort(task.scheduledDate, false)}
                        {task.assignedSeller
                          ? ` · ${task.assignedSeller.name}`
                          : ""}
                      </p>
                    </div>
                    <ToneChip tone={FOLLOW_UP_TONE[tone]}>
                      {tone === "vencido"
                        ? "Vencido"
                        : tone === "hoy"
                          ? "Hoy"
                          : "Próximo"}
                    </ToneChip>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={PANEL_CLASS}>
            <SectionHead
              title="Clientes recientes"
              href={canClientes ? `${Routes.panel}?tab=clientes` : undefined}
              icon={UserAdd01Icon}
              tone="blue"
            />
            {stats.recentLeads.length === 0 ? (
              <p className="text-sm text-dash-muted">
                Todavía no hay clientes. Extrae negocios desde Extracción B2B para
                llenar el pipeline.
              </p>
            ) : (
              <ul className="divide-y divide-dash-line">
                {stats.recentLeads.map((lead) => {
                  const status = lead.status?.[0]?.pipelineStatus;
                  return (
                    <li
                      key={lead.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        {canClientes ? (
                          <Link
                            href={Routes.panelLead(lead.id)}
                            className={ROW_LINK_CLASS}
                          >
                            {lead.businessName}
                          </Link>
                        ) : (
                          <p className="truncate text-[0.95rem] font-medium text-dash-ink">
                            {lead.businessName}
                          </p>
                        )}
                        <p className="mt-0.5 truncate text-sm text-dash-muted">
                          {[lead.category, lead.city]
                            .filter(Boolean)
                            .join(" · ") || "Sin categoría"}
                          {" · "}
                          {formatDate(lead.createdAt)}
                        </p>
                      </div>
                      <span className="flex max-w-[45%] shrink-0">
                        <PipelineStatusDot
                          status={status}
                          variant="pill"
                          size="sm"
                          label={status ? undefined : "Sin etapa"}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <section className={PANEL_CLASS}>
            <SectionHead title="Categorías" icon={Tag01Icon} tone="amber" />
            <ShareBars
              items={stats.topCategories}
              emptyLabel="Sin categorías todavía."
              tone="amber"
            />
          </section>
          <section className={PANEL_CLASS}>
            <SectionHead title="Ciudades" icon={Location01Icon} tone="teal" />
            <ShareBars items={stats.topCities} emptyLabel="Sin ciudades todavía." tone="teal" />
          </section>
          <section className={PANEL_CLASS}>
            <SectionHead title="Origen del lead" icon={Globe02Icon} tone="blue" />
            <ShareBars items={stats.topSources} emptyLabel="Sin fuentes todavía." tone="blue" />
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className={PANEL_CLASS}>
            <SectionHead
              title="Cotizaciones"
              href={
                canCotizaciones ? `${Routes.panel}?tab=cotizaciones` : undefined
              }
              icon={FileIcon}
              tone="amber"
            />
            <p className="-mt-2 mb-4 text-sm text-dash-muted">
              {stats.quotationsCount} en total
              {stats.acceptedQuotationValue > 0
                ? ` · aceptadas ${formatCurrency(stats.acceptedQuotationValue)}`
                : ""}
            </p>
            {stats.quotationsCount === 0 ? (
              <p className="text-sm text-dash-muted">
                Cuando envíes una cotización, aquí verás montos y estados.
              </p>
            ) : (
              <>
                <ShareBars
                  items={stats.quotationStatus}
                  emptyLabel="Sin cotizaciones."
                  toneByKey={QUOTATION_TONE}
                />
                <ul className="mt-4 divide-y divide-dash-line border-t border-dash-line">
                  {stats.recentQuotations.slice(0, 4).map((quotation) => {
                    const label = `${quotation.quotationNumber}${
                      quotation.lead?.businessName
                        ? ` · ${quotation.lead.businessName}`
                        : ""
                    }`;
                    return (
                      <li
                        key={quotation.id}
                        className="flex items-center justify-between gap-3 py-2.5 last:pb-0"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {canCotizaciones ? (
                            <Link
                              href={Routes.panelQuotation(quotation.id)}
                              className={ROW_LINK_CLASS}
                            >
                              {label}
                            </Link>
                          ) : (
                            <span className="truncate text-[0.95rem] font-medium text-dash-ink">
                              {label}
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-2.5">
                          {quotation.status ? (
                            <ToneChip tone={QUOTATION_TONE[quotation.status] ?? "gray"}>
                              {QUOTATION_STATUS_LABEL[quotation.status] ?? quotation.status}
                            </ToneChip>
                          ) : null}
                          <span className="text-sm font-semibold tabular-nums text-dash-ink">
                            {formatCurrency(quotation.total ?? 0)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>

          <section className={PANEL_CLASS}>
            <SectionHead
              title="Proyectos"
              href={canProyectos ? `${Routes.panel}?tab=proyectos` : undefined}
              icon={FolderIcon}
              tone="violet"
            />
            <p className="-mt-2 mb-4 text-sm text-dash-muted">
              {stats.projectsCount} en total
            </p>
            {stats.projectsCount === 0 ? (
              <p className="text-sm text-dash-muted">
                Los proyectos aparecen cuando cierras un cliente y das seguimiento
                al trabajo.
              </p>
            ) : (
              <>
                <ShareBars
                  items={stats.projectStatus}
                  emptyLabel="Sin proyectos."
                  toneByKey={PROJECT_TONE}
                />
                <ul className="mt-4 divide-y divide-dash-line border-t border-dash-line">
                  {stats.recentProjects.slice(0, 4).map((project) => (
                    <li
                      key={project.id}
                      className="flex items-center justify-between gap-3 py-2.5 last:pb-0"
                    >
                      {canProyectos ? (
                        <Link
                          href={Routes.panelProject(project.id)}
                          className={ROW_LINK_CLASS}
                        >
                          {project.name}
                        </Link>
                      ) : (
                        <span className="truncate text-[0.95rem] font-medium text-dash-ink">
                          {project.name}
                        </span>
                      )}
                      <ToneChip tone={(project.status && PROJECT_TONE[project.status]) || "gray"}>
                        {project.status ?? "—"}
                      </ToneChip>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        {isAdminCompany && team.length > 0 ? (
          <section className={PANEL_CLASS}>
            <SectionHead
              title="Equipo comercial"
              href={canVendedores ? `${Routes.panel}?tab=vendedores` : undefined}
              icon={UserGroupIcon}
              tone="blue"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-dash-line">
                    <th className={cn(META_CLASS, "pb-2.5 font-medium")}>Vendedor</th>
                    <th className={cn(META_CLASS, "whitespace-nowrap pb-2.5 pl-4 text-right font-medium")}>
                      Clientes
                    </th>
                    <th className={cn(META_CLASS, "whitespace-nowrap pb-2.5 pl-4 text-right font-medium")}>
                      Seguimientos
                    </th>
                    <th className={cn(META_CLASS, "whitespace-nowrap pb-2.5 pl-4 text-right font-medium")}>
                      Propuestas
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dash-line">
                  {team.slice(0, 8).map((seller) => (
                    <tr key={seller.id}>
                      <td className="whitespace-nowrap py-2.5 pr-3 font-medium text-dash-ink">
                        <span className="inline-flex items-center gap-2.5">
                          <DashAvatar
                            name={[seller.name, seller.lastName].filter(Boolean).join(" ") || "?"}
                            tone="person"
                            toneKey={seller.id}
                          />
                          {[seller.name, seller.lastName].filter(Boolean).join(" ")}
                        </span>
                      </td>
                      <td className="py-2.5 pl-4 text-right tabular-nums text-dash-ink">
                        {seller.businessLeadsAssignedCount ?? 0}
                      </td>
                      <td className="py-2.5 pl-4 text-right tabular-nums text-dash-ink">
                        {seller.followUpTasksCount ?? 0}
                      </td>
                      <td className="py-2.5 pl-4 text-right tabular-nums text-dash-ink">
                        {seller.proposalsCount ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        <section className={PANEL_CLASS}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h3 className={cn(PANEL_TITLE_CLASS, "flex items-center gap-2")}>
                {/* Extracción's sidebar tone (orange tint, never the strong orange). */}
                <ToneIcon icon={ZapIcon} tone="orange" size="card" />
                Créditos de extracción
              </h3>
              {credits.loading ? (
                <p className="mt-2 text-sm text-dash-muted">Consultando saldo…</p>
              ) : remainingQuota == null ? (
                <p className="mt-2 text-sm text-dash-muted">
                  No hay un periodo de créditos activo.
                </p>
              ) : (
                <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className={KPI_VALUE_CLASS}>
                    {remainingQuota.toLocaleString("es-MX")}
                  </span>
                  <span className="text-sm text-dash-muted">
                    disponibles de{" "}
                    {leadLimit != null ? leadLimit.toLocaleString("es-MX") : "—"}{" "}
                    este mes.
                  </span>
                </p>
              )}
            </div>
            <Link href={Routes.panelCredits} className={cn(GHOST_BUTTON_CLASS, "self-start sm:self-auto")}>
              Ver créditos
            </Link>
          </div>
          {remainingQuota != null && leadLimit != null && leadLimit > 0 ? (
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-dash-surface-2">
              <div
                className={cn(
                  "h-full rounded-full",
                  remainingQuota < 5
                    ? "bg-[#dc2626] dark:bg-[#f87171]"
                    : remainingQuota < 20
                      ? "bg-[#d97706] dark:bg-[#fbbf24]"
                      : "bg-dash-ink/60",
                )}
                style={{
                  width: `${Math.min(100, Math.max(4, (remainingQuota / leadLimit) * 100))}%`,
                }}
              />
            </div>
          ) : null}
        </section>

        <section className="space-y-3">
          <ReferralLinkSection
            userId={userId}
            referralCode={referralCode}
            bank={bank}
            clabe={clabe}
            cardNumber={cardNumber}
          />
          <div className="flex justify-end">
            <Link href={`${Routes.panel}?tab=referidos`} className={HEAD_LINK_CLASS}>
              Ver referidos y comisiones
              <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
            </Link>
          </div>
        </section>

        {hasAdminRole ? (
          <div className="flex justify-center pt-1">
            <Link
              href={Routes.panelAdmin}
              className={cn(
                "rounded-sm text-xs text-dash-muted underline decoration-dotted underline-offset-2 transition-colors hover:text-dash-ink",
                FOCUS_RING_CLASS,
              )}
            >
              Operaciones
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
