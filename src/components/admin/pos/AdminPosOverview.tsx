"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import type { IconSvgElement } from "@hugeicons/react";
import {
  CashierIcon,
  ChartBarLineIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  CreditCardIcon,
  Invoice01Icon,
  SquareLock02Icon,
  Tablet01Icon,
} from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS, ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { ADMIN_TABS } from "../constants";
import { AdminErrorState, AdminLoadingRows, AdminSectionCard, AdminStatStrip, AdminStatTile } from "../ui";
import AdminPosBusinessDrawer from "./AdminPosBusinessDrawer";
import PosBusinessRow from "./PosBusinessRow";
import {
  DAY_MS,
  POS_APP_STATUS_LABELS,
  POS_BUSINESS_PARAM,
  POS_VISTAS,
  posAppWhere,
  roundedNow,
  type PosStatusFilter,
} from "./constants";
import { LABEL_CLASS, posStatusTone } from "./posStyles";
import { ADMIN_POS_OVERVIEW_QUERY, type AdminPosApp, type AdminPosOverviewResponse } from "./queries";

/** Kadesh POS → Resumen: cuántos negocios hay en cada estado, cuánto se usa y a quién atender. */
export default function AdminPosOverview() {
  const { searchParams, setParams, goTo } = useAdminNavigation();
  const [now] = useState(roundedNow);

  const variables = useMemo(() => {
    const iso = (offsetDays: number) => new Date(now + offsetDays * DAY_MS).toISOString();
    const all = posAppWhere("all", now);
    return {
      allWhere: all,
      trialWhere: posAppWhere("trial", now),
      activeWhere: posAppWhere("active", now),
      graceWhere: posAppWhere("grace", now),
      readOnlyWhere: posAppWhere("read_only", now),
      newWhere: { ...all, activatedAt: { gte: iso(-30) } },
      endingWhere: { ...all, status: { equals: "trial" }, trialEndsAt: { gte: iso(0), lte: iso(7) } },
      salesWhere: { status: { equals: "paid" }, createdAt: { gte: iso(-30) } },
      devicesWhere: { lastSeenAt: { gte: iso(-7) } },
    };
  }, [now]);

  const { data, error, refetch } = useQuery<AdminPosOverviewResponse>(ADMIN_POS_OVERVIEW_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });

  const openBusiness = (companyId: string) => setParams({ [POS_BUSINESS_PARAM]: companyId });
  const openList = (estado: PosStatusFilter) =>
    goTo(ADMIN_TABS.POS, { vista: POS_VISTAS.BUSINESSES, estado: estado === "all" ? null : estado });

  if (error && !data) return <AdminErrorState message="No se pudo cargar el resumen de Kadesh POS." />;
  if (!data) return <AdminLoadingRows rows={6} />;

  return (
    <div className="flex flex-col gap-4">
      <AdminPosBusinessDrawer
        companyId={searchParams.get(POS_BUSINESS_PARAM)}
        onClose={() => setParams({ [POS_BUSINESS_PARAM]: null })}
        onChanged={() => void refetch()}
      />

      <AdminStatStrip columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-5" ariaLabel="Negocios por estado">
        <AdminStatTile
          bare
          variant="dark"
          icon={CashierIcon}
          iconTone="gray"
          label="Negocios con POS"
          value={data.total}
          hint={`Nuevos en 30 días: ${data.recent.toLocaleString("es-MX")}`}
          onClick={() => openList("all")}
        />
        <AdminStatTile
          bare
          icon={CheckmarkCircle02Icon}
          iconTone={posStatusTone("active")}
          label="Activos"
          value={data.active}
          tone="success"
          onClick={() => openList("active")}
        />
        <AdminStatTile
          bare
          icon={Clock01Icon}
          iconTone={posStatusTone("trial")}
          label="En prueba"
          value={data.trial}
          hint={`Vencen en 7 días: ${data.ending.toLocaleString("es-MX")}`}
          onClick={() => openList("trial")}
        />
        <AdminStatTile
          bare
          icon={CreditCardIcon}
          iconTone={posStatusTone("grace")}
          label="Pago pendiente"
          value={data.grace}
          tone={data.grace > 0 ? "warning" : "default"}
          onClick={() => openList("grace")}
        />
        <AdminStatTile
          bare
          icon={SquareLock02Icon}
          iconTone={posStatusTone("read_only")}
          label="Solo lectura"
          value={data.readOnly}
          hint="No pueden vender"
          onClick={() => openList("read_only")}
        />
      </AdminStatStrip>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AdminSectionCard title="Por estado" icon={ChartBarLineIcon} tone="gray">
          <StatusBreakdown
            items={[
              { status: "active", count: data.active },
              { status: "trial", count: data.trial },
              { status: "grace", count: data.grace },
              { status: "read_only", count: data.readOnly },
            ]}
          />
        </AdminSectionCard>
        <AdminStatStrip columns="grid-cols-2 lg:grid-cols-1" ariaLabel="Uso">
          <AdminStatTile
            bare
            icon={Invoice01Icon}
            iconTone="green"
            label="Ventas cobradas"
            value={data.sales}
            hint="Últimos 30 días"
          />
          <AdminStatTile
            bare
            icon={Tablet01Icon}
            iconTone="teal"
            label="Dispositivos en uso"
            value={data.devices}
            hint="Últimos 7 días"
          />
        </AdminStatStrip>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AttentionCard
          icon={Clock01Icon}
          tone={posStatusTone("trial")}
          title="Pruebas por vencer"
          description="Terminan en los próximos 7 días."
          empty="Ninguna prueba vence esta semana."
          apps={data.endingApps}
          now={now}
          onOpen={openBusiness}
        />
        <AttentionCard
          icon={CreditCardIcon}
          tone={posStatusTone("grace")}
          title="Pago pendiente"
          description="Falló su cobro. Siguen vendiendo hasta que acabe la gracia."
          empty="Nadie tiene un cobro pendiente."
          apps={data.graceApps}
          now={now}
          onOpen={openBusiness}
        />
      </div>
    </div>
  );
}

/**
 * Businesses that can sell (or could until recently) split by status: one stacked bar plus a
 * legend with the counts. Built from the counts the overview already brings (no extra request).
 */
function StatusBreakdown({ items }: { items: Array<{ status: string; count: number }> }) {
  const sum = items.reduce((acc, item) => acc + item.count, 0);
  const fmt = (value: number) => value.toLocaleString("es-MX");
  if (sum === 0) return <p className="text-sm text-dash-muted">Todavía no hay datos.</p>;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-dash-surface-2" aria-hidden>
        {items
          .filter((item) => item.count > 0)
          .map((item) => (
            <span
              key={item.status}
              className={cn("h-full", TONE_FILL_CLASS[posStatusTone(item.status)])}
              style={{ width: `${Math.max((item.count / sum) * 100, 1.5)}%` }}
            />
          ))}
      </div>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.status} className="min-w-0">
            <dt className={cn(LABEL_CLASS, "flex items-center gap-1.5")}>
              <span className={cn("size-2 shrink-0 rounded-full", TONE_FILL_CLASS[posStatusTone(item.status)])} aria-hidden />
              <span className="truncate">{POS_APP_STATUS_LABELS[item.status]}</span>
            </dt>
            <dd className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-k-display text-xl font-bold tracking-[-0.03em] tabular-nums text-dash-ink">
                {fmt(item.count)}
              </span>
              <span className="font-k-mono text-[0.72rem] tabular-nums text-dash-muted">
                {Math.round((item.count / sum) * 100)}%
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function AttentionCard({
  icon,
  tone,
  title,
  description,
  empty,
  apps,
  now,
  onOpen,
}: {
  icon: IconSvgElement;
  tone: AppTone;
  title: string;
  description: string;
  empty: string;
  apps: AdminPosApp[];
  now: number;
  onOpen: (companyId: string) => void;
}) {
  return (
    <AdminSectionCard title={title} description={description} icon={icon} tone={tone}>
      {apps.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-dash-muted">
          <ToneIcon icon={CheckmarkCircle02Icon} tone="green" size="card" />
          {empty}
        </p>
      ) : (
        <ul className="-mx-5 -mb-5 divide-y divide-dash-line overflow-hidden rounded-b-[20px] border-t border-dash-line md:-mx-6 md:-mb-6">
          {apps.map((app) => (
            <PosBusinessRow key={app.id} app={app} now={now} onOpen={onOpen} inCard />
          ))}
        </ul>
      )}
    </AdminSectionCard>
  );
}
