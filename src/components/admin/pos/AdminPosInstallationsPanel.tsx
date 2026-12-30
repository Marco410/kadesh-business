"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, ToolsIcon } from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminSegmented,
  AdminStatusBadge,
  formatMoney,
} from "../ui";
import AdminPosInstallationDrawer from "./AdminPosInstallationDrawer";
import AdminPosInstallationPricing from "./AdminPosInstallationPricing";
import { centsToPesos } from "./constants";
import {
  ADMIN_INSTALLATIONS_QUERY,
  INSTALLATION_PAGE_SIZE,
  INSTALLATION_PARAM,
  INSTALLATION_STATUSES,
  INSTALLATION_VIEW_PARAM,
  LOW_MARGIN_BPS,
  installationStatus,
  installationWhere,
  marginText,
  parseInstallationFilter,
  type AdminInstallationRow,
  type AdminInstallationsResponse,
  type InstallationFilter,
} from "./installations";
import { LIST_CLASS, MONO_META_CLASS, NAME_CLASS, ROW_BUTTON_CLASS, ROW_PAD_CLASS, posPill } from "./posStyles";

/** Kadesh POS → Instalaciones: what people ask for from the prices page, and the prices they see. */
export default function AdminPosInstallationsPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const view = searchParams.get(INSTALLATION_VIEW_PARAM) === "precios" ? "precios" : "solicitudes";
  return (
    <div className="flex flex-col gap-4">
      <AdminSegmented
        ariaLabel="Vista de Instalaciones"
        items={[
          { id: "solicitudes", label: "Solicitudes" },
          { id: "precios", label: "Precios y costos" },
        ]}
        value={view}
        onChange={(next) => setParams({ [INSTALLATION_VIEW_PARAM]: next === "precios" ? next : null, [INSTALLATION_PARAM]: null })}
      />
      {view === "precios" ? <AdminPosInstallationPricing /> : <Requests />}
    </div>
  );
}

function Requests() {
  const { searchParams, setParams } = useAdminNavigation();
  const filter = parseInstallationFilter(searchParams.get("estado"));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search, 300).trim();

  const variables = useMemo(
    () => ({
      where: installationWhere(filter, q),
      take: INSTALLATION_PAGE_SIZE,
      skip: (page - 1) * INSTALLATION_PAGE_SIZE,
      allWhere: installationWhere("all", q),
      ...Object.fromEntries(INSTALLATION_STATUSES.map((s) => [`${s.value}Where`, installationWhere(s.value, q)])),
    }),
    [filter, page, q],
  );
  const { data, loading, error, refetch } = useQuery<AdminInstallationsResponse>(ADMIN_INSTALLATIONS_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.installationRequests ?? [];
  const options: Array<{ value: InstallationFilter; label: string; dot?: string }> = [
    { value: "all", label: "Todas" },
    ...INSTALLATION_STATUSES.map((s) => ({ value: s.value, label: s.plural, dot: TONE_FILL_CLASS[s.tone] })),
  ];

  return (
    <>
      <AdminPosInstallationDrawer
        requestId={searchParams.get(INSTALLATION_PARAM)}
        onClose={() => setParams({ [INSTALLATION_PARAM]: null })}
        onChanged={() => void refetch()}
      />
      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Buscar por nombre, WhatsApp, ciudad o giro"
        />
        <AdminFilterChips
          label="Estado"
          options={options.map((option) => ({ ...option, count: data?.[option.value] ?? null }))}
          value={filter}
          onChange={(value) => {
            setPage(1);
            setParams({ estado: value === "all" ? null : value });
          }}
        />
      </div>

      {error && !data ? (
        <AdminErrorState message="No se pudieron cargar las solicitudes de instalación." />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={6} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          icon={ToolsIcon}
          title={q ? "Sin resultados" : "No hay solicitudes aquí"}
          description={q ? "Ninguna solicitud coincide con la búsqueda." : "Cuando alguien arme su instalación en la página de precios aparecerá en la lista."}
        />
      ) : (
        <ul className={LIST_CLASS}>
          {rows.map((row) => (
            <RequestRow key={row.id} row={row} onOpen={() => setParams({ [INSTALLATION_PARAM]: row.id })} />
          ))}
        </ul>
      )}

      <AdminPagination totalCount={data?.[filter] ?? 0} pageSize={INSTALLATION_PAGE_SIZE} currentPage={page} onPageChange={setPage} />
    </>
  );
}

function RequestRow({ row, onOpen }: { row: AdminInstallationRow; onOpen: () => void }) {
  const status = installationStatus(row.status);
  const low = row.marginBps < LOW_MARGIN_BPS;
  return (
    <li>
      <button type="button" onClick={onOpen} className={cn(ROW_BUTTON_CLASS, ROW_PAD_CLASS)}>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn(NAME_CLASS, "min-w-0 truncate")}>{row.name}</span>
            <AdminStatusBadge label={status.label} className={posPill(status.tone)} />
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-dash-soft [overflow-wrap:anywhere]">
            {row.businessType} · {row.city}
          </span>
          <span className={cn(MONO_META_CLASS, "mt-0.5 block")}>{formatDateShort(row.createdAt)}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className={cn(NAME_CLASS, "block tabular-nums")}>{formatMoney(centsToPesos(row.totalCents), "MXN")}</span>
          {row.isProfitPartial ? <span className="block text-[12px] text-dash-muted">+ por cotizar</span> : null}
          <span className={cn("mt-0.5 inline-flex items-center gap-1 text-[12px] font-medium tabular-nums", low ? "text-tint-red-fg" : "text-dash-muted")}>
            {low ? <HugeiconsIcon icon={Alert02Icon} size={14} aria-hidden /> : null}
            Ganancia {marginText(row.marginBps)}
            {row.isProfitPartial ? " (parcial)" : ""}
          </span>
        </span>
      </button>
    </li>
  );
}
