"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { CashierIcon } from "@hugeicons/core-free-icons";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  surfaceClass,
} from "../ui";
import AdminPosBusinessDrawer from "./AdminPosBusinessDrawer";
import PosBusinessRow from "./PosBusinessRow";
import {
  POS_BUSINESS_PARAM,
  POS_PAGE_SIZE,
  POS_STATUS_FILTERS,
  parsePosStatusFilter,
  posAppWhere,
  roundedNow,
  type PosStatusFilter,
} from "./constants";
import { ADMIN_POS_BUSINESSES_QUERY, type AdminPosBusinessesResponse } from "./queries";

/** Kadesh POS → Negocios: quién lo tiene, en qué estado y con qué plan. Lo más nuevo primero. */
export default function AdminPosBusinessesPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const filter = parsePosStatusFilter(searchParams.get("estado"));
  const [now] = useState(roundedNow);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search, 300).trim();

  const variables = useMemo(() => {
    const where = (status: PosStatusFilter) => {
      const base = posAppWhere(status, now);
      return q ? { AND: [base, { company: { name: { contains: q, mode: "insensitive" } } }] } : base;
    };
    return {
      where: where(filter),
      take: POS_PAGE_SIZE,
      skip: (page - 1) * POS_PAGE_SIZE,
      allWhere: where("all"),
      trialWhere: where("trial"),
      activeWhere: where("active"),
      graceWhere: where("grace"),
      readOnlyWhere: where("read_only"),
      cancelledWhere: where("cancelled"),
    };
  }, [filter, now, page, q]);

  const { data, loading, error, refetch } = useQuery<AdminPosBusinessesResponse>(ADMIN_POS_BUSINESSES_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.saasCompanyApps ?? [];

  return (
    <div className="flex flex-col gap-4">
      <AdminPosBusinessDrawer
        companyId={searchParams.get(POS_BUSINESS_PARAM)}
        onClose={() => setParams({ [POS_BUSINESS_PARAM]: null })}
        onChanged={() => void refetch()}
      />

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Buscar negocio por nombre"
        />
        <AdminFilterChips
          label="Estado"
          options={POS_STATUS_FILTERS.map((option) => ({ ...option, count: data?.[option.value] ?? null }))}
          value={filter}
          onChange={(value) => {
            setPage(1);
            setParams({ estado: value === "all" ? null : value });
          }}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudieron cargar los negocios de Kadesh POS." />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={6} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          icon={CashierIcon}
          title={q ? "Sin resultados" : "No hay negocios aquí"}
          description={
            q ? "Ningún negocio con Kadesh POS coincide con la búsqueda." : "Cuando un negocio llegue a este estado aparecerá en la lista."
          }
        />
      ) : (
        <ul className={`${surfaceClass} divide-y divide-dash-line overflow-hidden`}>
          {rows.map((app) => (
            <PosBusinessRow
              key={app.id}
              app={app}
              now={now}
              onOpen={(companyId) => setParams({ [POS_BUSINESS_PARAM]: companyId })}
            />
          ))}
        </ul>
      )}

      <AdminPagination
        totalCount={data?.[filter] ?? 0}
        pageSize={POS_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
