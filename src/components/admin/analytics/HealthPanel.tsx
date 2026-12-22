"use client";

import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowRight01Icon,
  ChartIncreaseIcon,
  CheckmarkCircle02Icon,
  EyeIcon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { DashAvatar, type AppTone } from "kadesh/components/app-shell";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { useUser } from "kadesh/utils/UserContext";
import { cn } from "kadesh/utils/cn";
import {
  ADMIN_PAGE_SIZE,
  COMPANY_OWNER_FILTERS,
  HEALTH_COMPONENTS,
  HEALTH_LEVELS,
  HEALTH_SIGNALS,
  HEALTH_SORT_OPTIONS,
  parseCompanyOwnerFilter,
  parseHealthSort,
} from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useUrlSearch } from "../hooks/useUrlSearch";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatStrip,
  AdminStatTile,
  InfoTip,
  formatPersonName,
  surfaceClass,
} from "../ui";
import { SubscriptionStatusBadge } from "../clients/AdminCompaniesList";
import {
  ADMIN_HEALTH_QUERY,
  type AdminCompanyHealth,
  type AdminHealthResponse,
} from "./analytics-queries";
import { HealthBadge, HealthSignals, HealthTrend } from "./HealthBadge";
import HowHealthWorks from "./HowHealthWorks";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import { CLICK_ROW_CLASS, COMPANY_LINK_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "./analyticsStyles";

/** Color layer: icon and tone of each level / signal cell (by meaning). */
const CELL_STYLE: Record<string, { icon: IconSvgElement; tone: AppTone }> = {
  healthy: { icon: CheckmarkCircle02Icon, tone: "green" },
  watch: { icon: EyeIcon, tone: "amber" },
  risk: { icon: Alert02Icon, tone: "red" },
  churn_risk: { icon: UserRemove01Icon, tone: "red" },
  upsell: { icon: ChartIncreaseIcon, tone: "green" },
};

/** Cada parte ocupa un ancho según sus puntos máximos: la fila completa son los 100 puntos. */
const PARTS_GRID = { gridTemplateColumns: HEALTH_COMPONENTS.map((part) => `${part.max}fr`).join(" ") };

/**
 * Barras chicas de las 5 partes de la salud (puntos de su máximo). En la tabla los nombres van una
 * sola vez en el encabezado.
 */
function ComponentBars({
  health,
  showLabels = true,
}: {
  health: AdminCompanyHealth;
  showLabels?: boolean;
}) {
  return (
    <div className="grid gap-1" style={PARTS_GRID} aria-label="Partes de la salud">
      {HEALTH_COMPONENTS.map((part) => {
        const points = health.components[part.key];
        return (
          <div key={part.key} title={`${part.label}: ${points} de ${part.max}`} className="min-w-0">
            <div className="h-1.5 overflow-hidden rounded-full bg-dash-surface-2">
              <div
                className={cn(
                  "h-full rounded-full",
                  points / part.max >= 0.7
                    ? "bg-tint-green-fg"
                    : points / part.max >= 0.4
                      ? "bg-tint-amber-fg"
                      : "bg-tint-red-fg",
                )}
                style={{ width: `${Math.max((points / part.max) * 100, points > 0 ? 6 : 0)}%` }}
              />
            </div>
            {showLabels ? (
              <p className="mt-1 truncate text-[10px] text-dash-faint">{part.label}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function teamLine(health: AdminCompanyHealth) {
  const team = `${health.activeUsers} de ${health.teamSize} entraron`;
  const seen = health.lastSeenAt ? `último acceso ${formatDate(health.lastSeenAt)}` : "nadie ha entrado";
  return `${team} · ${seen}`;
}

export default function HealthPanel() {
  const { searchParams, setParams, openCompany } = useAdminNavigation();
  const search = useUrlSearch();
  const { user } = useUser();
  const level = HEALTH_LEVELS.find((item) => item.slug === searchParams.get("nivel")) ?? null;
  const signal = HEALTH_SIGNALS.find((item) => item.slug === searchParams.get("senal")) ?? null;
  const sort = parseHealthSort(searchParams.get("orden"));
  const owner = parseCompanyOwnerFilter(searchParams.get("cuentas"));
  const page = Math.max(1, Number(searchParams.get("pagina")) || 1);

  const { data, loading, error } = useQuery<AdminHealthResponse>(ADMIN_HEALTH_QUERY, {
    variables: {
      input: {
        search: search.query || null,
        label: level?.value ?? null,
        flag: signal?.value ?? null,
        sort,
        accountManagerId: owner === "mias" ? user?.id ?? null : null,
        take: ADMIN_PAGE_SIZE,
        skip: (page - 1) * ADMIN_PAGE_SIZE,
      },
    },
    fetchPolicy: "cache-and-network",
  });
  const result = data?.adminHealth;
  const rows = result?.items ?? [];
  const counts = useMemo(
    () => new Map((result?.counts ?? []).map((row) => [row.key, row.count])),
    [result?.counts],
  );
  const count = (key: string) => (result ? counts.get(key) ?? 0 : "—");

  const toggle = (param: "nivel" | "senal", slug: string, active: boolean) =>
    setParams({ [param]: active ? null : slug, pagina: null });

  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />;

  if (result && !result.ready) {
    return (
      <AdminEmptyState
        title="Todavía no hay datos para calcular la salud"
        description="La salud sale del resumen diario de uso, que se arma cada noche. Para llenar semanas pasadas corre pnpm usage:rollup en el back."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide
        note={
          result?.computedThrough
            ? `Datos hasta el ${formatDateShort(`${result.computedThrough}T12:00:00`, false)}.`
            : undefined
        }
      >
        Salud de 0 a 100 de cada cuenta viva (activa, en prueba o con pago pendiente), con lo que
        hizo en las últimas 4 semanas. Empieza por las de arriba (peor salud) y por las señales de
        riesgo de baja: son a quién llamar primero. Toca una empresa para abrir su 360.
      </ViewGuide>

      <AdminStatStrip ariaLabel="Cuentas por nivel y señal" columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {HEALTH_LEVELS.map((item) => (
          <AdminStatTile
            key={item.slug}
            bare
            icon={CELL_STYLE[item.value].icon}
            iconTone={CELL_STYLE[item.value].tone}
            selected={level?.slug === item.slug}
            label={item.label}
            value={count(item.value)}
            tone={
              level?.slug === item.slug
                ? item.value === "risk"
                  ? "danger"
                  : item.value === "watch"
                    ? "warning"
                    : "success"
                : "default"
            }
            onClick={() => toggle("nivel", item.slug, level?.slug === item.slug)}
            help={item.value === "healthy" ? HELP.healthy : item.value === "watch" ? HELP.watch : HELP.risk}
          />
        ))}
        {HEALTH_SIGNALS.map((item) => (
          <AdminStatTile
            key={item.slug}
            bare
            icon={CELL_STYLE[item.value].icon}
            iconTone={CELL_STYLE[item.value].tone}
            selected={signal?.slug === item.slug}
            label={item.label}
            value={count(item.value)}
            hint={item.value === "churn_risk" ? "Pueden irse" : "Pueden comprar más"}
            help={item.value === "churn_risk" ? HELP.churnRisk : HELP.upsell}
            tone={signal?.slug === item.slug ? (item.value === "churn_risk" ? "danger" : "success") : "default"}
            onClick={() => toggle("senal", item.slug, signal?.slug === item.slug)}
          />
        ))}
      </AdminStatStrip>

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search.value}
          onChange={search.setValue}
          placeholder="Buscar empresa, correo o alguien de su equipo"
        />
        <AdminFilterChips
          label="Nivel"
          options={[{ value: "todas", label: "Todos" }, ...HEALTH_LEVELS.map((l) => ({ value: l.slug, label: l.label }))]}
          value={level?.slug ?? "todas"}
          onChange={(value) => setParams({ nivel: value === "todas" ? null : value, pagina: null })}
        />
        <AdminFilterChips
          label="Señal"
          options={[{ value: "todas", label: "Todas" }, ...HEALTH_SIGNALS.map((s) => ({ value: s.slug, label: s.label }))]}
          value={signal?.slug ?? "todas"}
          onChange={(value) => setParams({ senal: value === "todas" ? null : value, pagina: null })}
        />
        <AdminFilterChips
          label="Orden"
          options={[...HEALTH_SORT_OPTIONS]}
          value={sort}
          onChange={(value) => setParams({ orden: value === "risk" ? null : value, pagina: null })}
        />
        <AdminFilterChips
          label="Cuentas"
          options={[...COMPANY_OWNER_FILTERS]}
          value={owner}
          onChange={(value) => setParams({ cuentas: value === "todas" ? null : value, pagina: null })}
        />
      </div>

      {loading && rows.length === 0 ? (
        <AdminLoadingRows />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="No hay cuentas con estos filtros"
          description={
            owner === "mias"
              ? "No tienes cuentas asignadas con estos filtros."
              : "Prueba otro nivel o quita la señal."
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3 lg:hidden">
            {rows.map((health) => (
              <li key={health.companyId}>
                <button
                  type="button"
                  onClick={() => openCompany(health.companyId)}
                  className={cn(
                    surfaceClass,
                    "w-full cursor-pointer p-4 text-left transition-colors hover:border-dash-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <DashAvatar name={health.companyName} tone="person" toneKey={health.companyId} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-dash-ink">{health.companyName}</p>
                        <p className="mt-0.5 text-xs text-dash-muted">
                          {health.planName ?? "Sin plan"}
                        </p>
                      </div>
                    </div>
                    <HealthBadge score={health.score} label={health.label} showLabel />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <SubscriptionStatusBadge status={health.subscriptionStatus} />
                    <HealthTrend trend={health.trend} changePct={health.changePct} />
                  </div>
                  {health.flags.length ? (
                    <div className="mt-3">
                      <HealthSignals flags={health.flags} />
                    </div>
                  ) : null}
                  <div className="mt-3">
                    <ComponentBars health={health} />
                  </div>
                  <p className="mt-2 text-xs text-dash-faint">{teamLine(health)}</p>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto lg:block")}>
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead>
                <tr>
                  <th className={cn(TH_BASE_CLASS, "py-3 px-4")}>Empresa</th>
                  <th className={cn(TH_BASE_CLASS, "py-3 px-4")}>
                    <span className="inline-flex items-center gap-1">
                      Salud <InfoTip label="Salud">{HELP.healthScore}</InfoTip>
                    </span>
                  </th>
                  <th className={cn(TH_BASE_CLASS, "py-3 px-4")}>
                    <span className="inline-flex items-center gap-1">
                      Señales <InfoTip label="Señales">{HELP.healthSignals}</InfoTip>
                    </span>
                  </th>
                  <th className={cn(TH_BASE_CLASS, "py-3 w-80 px-4")}>
                    <span className="sr-only">Partes de la salud</span>
                    <span className="mb-1 inline-flex items-center gap-1">
                      Partes <InfoTip label="Partes de la salud">{HELP.healthParts}</InfoTip>
                    </span>
                    <span aria-hidden className="grid gap-1 text-[10px] normal-case tracking-normal" style={PARTS_GRID}>
                      {HEALTH_COMPONENTS.map((part) => (
                        <span key={part.key} className="truncate" title={part.hint}>
                          {part.label}
                        </span>
                      ))}
                    </span>
                  </th>
                  <th className={cn(TH_BASE_CLASS, "py-3 px-4")}>
                    <span className="inline-flex items-center gap-1">
                      Equipo <InfoTip label="Equipo">{HELP.healthTeam}</InfoTip>
                    </span>
                  </th>
                  <th className={cn(TH_BASE_CLASS, "py-3 w-10 px-2")}>
                    <span className="sr-only">Abrir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((health) => (
                  <tr
                    key={health.companyId}
                    onClick={() => openCompany(health.companyId)}
                    className={CLICK_ROW_CLASS}
                  >
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-top")}>
                      <div className="flex items-start gap-2.5">
                      <DashAvatar name={health.companyName} tone="person" toneKey={health.companyId} />
                      <div className="min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCompany(health.companyId);
                        }}
                        className={COMPANY_LINK_CLASS}
                      >
                        {health.companyName}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-dash-muted">
                          {health.planName ?? "Sin plan"}
                        </span>
                        <SubscriptionStatusBadge status={health.subscriptionStatus} />
                      </div>
                      {health.accountManager ? (
                        <p className="mt-1 text-xs text-dash-faint">
                          Cuenta de {formatPersonName(health.accountManager.name, health.accountManager.lastName)}
                        </p>
                      ) : null}
                      </div>
                      </div>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-top")}>
                      <HealthBadge score={health.score} label={health.label} showLabel />
                      <div className="mt-1">
                        <HealthTrend trend={health.trend} changePct={health.changePct} />
                      </div>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "max-w-xs px-4 py-3 align-top")}>
                      {health.flags.length ? (
                        <HealthSignals flags={health.flags} />
                      ) : (
                        <span className="text-xs text-dash-faint">—</span>
                      )}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-top")}>
                      <ComponentBars health={health} showLabels={false} />
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-top text-xs text-dash-muted")}>
                      <p className="tabular-nums">
                        {health.activeUsers} de {health.teamSize} entraron
                      </p>
                      <p className="mt-0.5 text-dash-faint">
                        {health.lastSeenAt ? formatDate(health.lastSeenAt) : "Nadie ha entrado"}
                      </p>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-2 py-3 align-top text-dash-faint")}>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalCount={result?.total ?? 0}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={(next) => setParams({ pagina: next > 1 ? String(next) : null })}
          />
        </>
      )}

      <HowHealthWorks />
    </div>
  );
}
