"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { Activity01Icon } from "@hugeicons/core-free-icons";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
} from "../ui";
import AdminPosBusinessDrawer from "./AdminPosBusinessDrawer";
import PosActivityList from "./PosActivityList";
import { POS_BUSINESS_PARAM, POS_PAGE_SIZE, type PosActivityFilter } from "./constants";
import { LIST_CLASS, POS_ACTIVITY_FILTER_OPTIONS } from "./posStyles";
import { ADMIN_POS_ACTIVITY_QUERY, type AdminPosActivityResponse } from "./queries";

/** Kadesh POS → Actividad: la bitácora de las cajas de todos los negocios (se guarda 180 días). */
export default function AdminPosActivityPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<PosActivityFilter>("all");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search, 300).trim();

  const variables = useMemo(
    () => ({
      where: {
        ...(category !== "all" ? { category: { equals: category } } : {}),
        ...(q ? { company: { name: { contains: q, mode: "insensitive" } } } : {}),
      },
      take: POS_PAGE_SIZE,
      skip: (page - 1) * POS_PAGE_SIZE,
    }),
    [category, page, q],
  );
  const { data, loading, error } = useQuery<AdminPosActivityResponse>(ADMIN_POS_ACTIVITY_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.posActivities ?? [];

  return (
    <div className="flex flex-col gap-4">
      <AdminPosBusinessDrawer
        companyId={searchParams.get(POS_BUSINESS_PARAM)}
        onClose={() => setParams({ [POS_BUSINESS_PARAM]: null })}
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
          label="Tipo"
          options={POS_ACTIVITY_FILTER_OPTIONS}
          value={category}
          onChange={(value) => {
            setCategory(value);
            setPage(1);
          }}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudo cargar la actividad de Kadesh POS." />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={8} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          icon={Activity01Icon}
          title="Sin actividad"
          description="No hay movimientos con estos filtros. La bitácora guarda los últimos 180 días."
        />
      ) : (
        <div className={LIST_CLASS}>
          <div className="px-4 py-1 sm:px-5">
            <PosActivityList rows={rows} onOpenBusiness={(id) => setParams({ [POS_BUSINESS_PARAM]: id })} />
          </div>
        </div>
      )}

      <AdminPagination
        totalCount={data?.total ?? 0}
        pageSize={POS_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
