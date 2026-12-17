"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { ADMIN_TABS } from "../constants";
import { AdminErrorState, AdminLoadingRows, AdminSectionCard, AdminStatTile } from "../ui";
import AdminPosBusinessDrawer from "./AdminPosBusinessDrawer";
import PosBusinessRow from "./PosBusinessRow";
import { DAY_MS, POS_BUSINESS_PARAM, POS_VISTAS, posAppWhere, roundedNow, type PosStatusFilter } from "./constants";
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatTile
          variant="dark"
          label="Negocios con POS"
          value={data.total}
          hint={`Nuevos en 30 días: ${data.recent.toLocaleString("es-MX")}`}
          onClick={() => openList("all")}
        />
        <AdminStatTile label="Activos" value={data.active} tone="success" onClick={() => openList("active")} />
        <AdminStatTile
          label="En prueba"
          value={data.trial}
          hint={`Vencen en 7 días: ${data.ending.toLocaleString("es-MX")}`}
          onClick={() => openList("trial")}
        />
        <AdminStatTile
          label="Pago pendiente"
          value={data.grace}
          tone={data.grace > 0 ? "warning" : "default"}
          onClick={() => openList("grace")}
        />
        <AdminStatTile
          label="Solo lectura"
          value={data.readOnly}
          hint="No pueden vender"
          onClick={() => openList("read_only")}
        />
        <AdminStatTile label="Ventas cobradas" value={data.sales} hint="Últimos 30 días" />
        <AdminStatTile label="Dispositivos en uso" value={data.devices} hint="Últimos 7 días" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AttentionCard
          title="Pruebas por vencer"
          description="Terminan en los próximos 7 días."
          empty="Ninguna prueba vence esta semana."
          apps={data.endingApps}
          now={now}
          onOpen={openBusiness}
        />
        <AttentionCard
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

function AttentionCard({
  title,
  description,
  empty,
  apps,
  now,
  onOpen,
}: {
  title: string;
  description: string;
  empty: string;
  apps: AdminPosApp[];
  now: number;
  onOpen: (companyId: string) => void;
}) {
  return (
    <AdminSectionCard title={title} description={description}>
      {apps.length === 0 ? (
        <p className="text-sm text-dash-muted">{empty}</p>
      ) : (
        <ul className="-mx-4 divide-y divide-dash-line">
          {apps.map((app) => (
            <PosBusinessRow key={app.id} app={app} now={now} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </AdminSectionCard>
  );
}
