"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import {
  Alert02Icon,
  RefreshIcon,
  SparklesIcon,
  Timer02Icon,
} from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS, TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { formatDate } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { Routes } from "kadesh/core/routes";
import { HugeiconsIcon } from "@hugeicons/react";
import { AppChip } from "../activity/ActivityContext";
import {
  ACTIVITY_APP_FILTER_OPTIONS,
  errorKindStyle,
  errorStatusTone,
} from "../activity/activityStyles";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "../analytics/analyticsStyles";
import {
  ADMIN_TABS,
  activityAppValue,
  pageLabel,
  parseActivityAppSlug,
} from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatStrip,
  AdminStatTile,
  surfaceClass,
} from "../ui";
import {
  ADMIN_ERROR_ISSUES_QUERY,
  ERRORS_PAGE_SIZE,
  ERROR_RANGE_FILTERS,
  ERROR_STATUS_FILTERS,
  errorOriginLabel,
  parseErrorRange,
  parseErrorStatus,
  type AdminErrorIssuesResponse,
} from "./app-errors-queries";
import ErrorIssueDrawer from "./ErrorIssueDrawer";
import { ErrorStatusPill } from "./ErrorStatusPill";

/** Status chips carry the dot of their pill. */
const STATUS_FILTER_OPTIONS = ERROR_STATUS_FILTERS.map(({ value, label, api }) => ({
  value,
  label,
  dot: api === "all" ? undefined : TONE_FILL_CLASS[errorStatusTone(api, false)],
}));

const TH = `${TH_BASE_CLASS} px-3 py-2.5`;
const TD = `${TD_BASE_CLASS} px-3 py-3 align-middle`;

/**
 * Bandeja de Errores: lo que le falla a la gente (servidor y navegador), agrupado por error.
 * Cada fila dice cuántas veces pasó, a cuántas personas, en qué app y pantalla, y si ya se
 * resolvió. Al tocarla se abre el detalle con las ocurrencias y las acciones.
 */
export default function AdminErrorsPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const statusSlug = parseErrorStatus(searchParams.get("estado"));
  const rangeSlug = parseErrorRange(searchParams.get("rango"));
  const appSlug = parseActivityAppSlug(searchParams.get("app"));
  const openFingerprint = searchParams.get("huella");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  // The page belongs to one set of filters: changing any of them goes back to the first.
  const filterKey = [statusSlug, rangeSlug, appSlug, debouncedSearch.trim()].join("|");
  const [paging, setPaging] = useState({ filterKey, page: 1 });
  const page = paging.filterKey === filterKey ? paging.page : 1;

  const variables = useMemo(
    () => ({
      input: {
        status: ERROR_STATUS_FILTERS.find((item) => item.value === statusSlug)?.api ?? "open",
        days: ERROR_RANGE_FILTERS.find((item) => item.value === rangeSlug)?.days ?? 7,
        app: activityAppValue(appSlug),
        search: debouncedSearch.trim() || null,
        take: ERRORS_PAGE_SIZE,
        skip: (page - 1) * ERRORS_PAGE_SIZE,
      },
    }),
    [statusSlug, rangeSlug, appSlug, debouncedSearch, page],
  );

  const { data, loading, error, refetch } = useQuery<AdminErrorIssuesResponse>(
    ADMIN_ERROR_ISSUES_QUERY,
    { variables, fetchPolicy: "cache-and-network" },
  );
  const items = data?.adminErrorIssues.items ?? [];
  const openCount = data?.adminErrorIssues.openCount ?? null;
  const selected = items.find((item) => item.fingerprint === openFingerprint) ?? null;
  const totals = data?.adminErrorIssues;

  return (
    <div className="flex flex-col gap-4">
      {/* The page header already shows the «Errores» title; only the how-to line stays. */}
      <p className="max-w-3xl text-sm text-dash-muted">
        Lo que le falla a la gente en Kadesh Pet, Negocios, Kadesh POS y la app, agrupado por error. Incluye
        errores del servidor y del navegador (sin conexión, pantallas caídas).
        {openCount != null ? ` ${openCount.toLocaleString("es-MX")} abiertos en el periodo.` : ""}
      </p>

      {totals?.hiddenProbeEvents ? (
        <p className="text-sm text-dash-muted">
          {totals.hiddenProbeEvents.toLocaleString("es-MX")}{" "}
          {totals.hiddenProbeEvents === 1 ? "rechazo" : "rechazos"} de sondeos de la API no{" "}
          {totals.hiddenProbeEvents === 1 ? "sale" : "salen"} aquí.{" "}
          <Link
            href={Routes.panelAdminTab(ADMIN_TABS.SECURITY)}
            className={cn("rounded-sm font-medium text-dash-ink underline underline-offset-2", FOCUS_RING_CLASS)}
          >
            Ver en Seguridad
          </Link>
        </p>
      ) : null}

      {totals ? (
        <AdminStatStrip ariaLabel="Resumen de errores" columns="grid-cols-2 lg:grid-cols-4">
          <AdminStatTile
            bare
            label="Abiertos"
            icon={Alert02Icon}
            iconTone="red"
            value={openCount ?? 0}
            tone={openCount ? "danger" : "default"}
            hint="En el periodo"
          />
          <AdminStatTile
            bare
            label="Nuevos (24 h)"
            icon={SparklesIcon}
            iconTone="blue"
            value={totals.freshCount}
            hint="En el periodo"
          />
          <AdminStatTile
            bare
            label="Reabiertos"
            icon={RefreshIcon}
            iconTone="amber"
            value={totals.reopenedCount}
            tone={totals.reopenedCount ? "warning" : "default"}
            hint="En el periodo"
          />
          <AdminStatTile
            bare
            label="Veces"
            icon={Timer02Icon}
            iconTone="gray"
            value={totals.timesCount}
            hint="En el periodo"
          />
        </AdminStatStrip>
      ) : null}

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar mensaje, operación o pantalla"
        />
        <AdminFilterChips
          label="Estado"
          options={STATUS_FILTER_OPTIONS}
          value={statusSlug}
          onChange={(value) => setParams({ estado: value === "abiertos" ? null : value })}
        />
        <AdminFilterChips
          label="App"
          options={ACTIVITY_APP_FILTER_OPTIONS}
          value={appSlug}
          onChange={(value) => setParams({ app: value === "todas" ? null : value })}
        />
        <AdminFilterChips
          label="Periodo"
          options={ERROR_RANGE_FILTERS.map(({ value, label }) => ({ value, label }))}
          value={rangeSlug}
          onChange={(value) => setParams({ rango: value === "7d" ? null : value })}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudieron cargar los errores." />
      ) : loading && !data ? (
        <AdminLoadingRows rows={6} />
      ) : items.length === 0 ? (
        <AdminEmptyState
          title={statusSlug === "abiertos" ? "Sin errores abiertos" : "Sin errores con ese filtro"}
          description="Cuando a alguien le falle algo, aparece aquí agrupado."
        />
      ) : (
        <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
          <div className="relative overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className={TH}>Error</th>
                  <th className={cn(TH, "hidden md:table-cell")}>Dónde</th>
                  <th className={cn(TH, "text-right")}>Veces</th>
                  <th className={cn(TH, "hidden text-right sm:table-cell")}>Personas</th>
                  <th className={cn(TH, "hidden lg:table-cell")}>Última vez</th>
                  <th className={TH}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {items.map((issue) => {
                  const kind = errorKindStyle(issue);
                  return (
                    <tr
                      key={issue.fingerprint}
                      className={CLICK_ROW_CLASS}
                      onClick={() => setParams({ huella: issue.fingerprint }, "push")}
                    >
                      <td className={cn(TD, "max-w-[22rem]")}>
                        <div className="flex min-w-0 items-start gap-3">
                          {/* Severity cue by origin (red server/crash/code, amber network/chunk, gray warning). */}
                          <span
                            className={cn(
                              "mt-0.5 hidden size-8 shrink-0 place-items-center rounded-[10px] sm:grid",
                              TONE_TILE_CLASS[issue.status === "open" ? kind.tone : "gray"],
                            )}
                            aria-hidden
                          >
                            <HugeiconsIcon icon={kind.icon} size={16} strokeWidth={1.8} />
                          </span>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setParams({ huella: issue.fingerprint }, "push");
                            }}
                            className={cn("block min-w-0 flex-1 cursor-pointer rounded-sm text-left", FOCUS_RING_CLASS)}
                          >
                            <span className="block truncate font-semibold text-dash-ink">{issue.title}</span>
                            {issue.message ? (
                              <span className="mt-0.5 line-clamp-2 break-words font-k-mono text-[0.7rem] text-dash-muted">
                                {issue.message}
                              </span>
                            ) : null}
                            <span className="mt-0.5 block text-xs text-dash-faint">{errorOriginLabel(issue)}</span>
                          </button>
                        </div>
                      </td>
                      <td className={cn(TD, "hidden md:table-cell")}>
                        <div className="flex flex-col items-start gap-1">
                          <AppChip app={issue.app} />
                          {issue.page ? (
                            <span className="text-xs text-dash-muted" title={issue.page}>
                              {pageLabel(issue.page) ?? issue.page}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className={cn(TD, "text-right font-k-display text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-dash-ink")}>
                        {issue.count.toLocaleString("es-MX")}
                      </td>
                      <td className={cn(TD, "hidden text-right tabular-nums text-dash-soft sm:table-cell")}>
                        <span className="font-k-display font-semibold">{issue.people.toLocaleString("es-MX")}</span>
                        {issue.anonymous ? (
                          <span className="block text-[11px] text-dash-faint">+{issue.anonymous} sin sesión</span>
                        ) : null}
                      </td>
                      <td className={cn(TD, "hidden whitespace-nowrap text-dash-soft lg:table-cell")}>
                        {formatDate(issue.lastSeen)}
                      </td>
                      <td className={TD}>
                        <ErrorStatusPill issue={issue} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totals && !error ? (
        <AdminPagination
          totalCount={totals.totalCount}
          pageSize={ERRORS_PAGE_SIZE}
          currentPage={page}
          onPageChange={(next) => setPaging({ filterKey, page: next })}
        />
      ) : null}

      <ErrorIssueDrawer
        issue={selected}
        onClose={() => setParams({ huella: null })}
        onChanged={() => {
          // El error puede salir del filtro actual (p. ej. Abiertos): se cierra y se recarga.
          setParams({ huella: null });
          void refetch();
        }}
      />
    </div>
  );
}
