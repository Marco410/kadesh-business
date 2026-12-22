"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { DashAvatar } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import {
  ADMIN_OVERVIEW_QUERY,
  ADMIN_PET_PLACE_SERVICE_QUERY,
  ADMIN_PET_PLACE_SERVICES_QUERY,
  UPDATE_PET_PLACE_MUTATION,
  UPDATE_PET_PLACE_SERVICE_MUTATION,
  type AdminPetPlaceServicesResponse,
} from "./queries";
import {
  ADMIN_PAGE_SIZE,
  PET_PLACE_CLAIM_STATUS,
  PET_PLACE_SERVICE_STATUS,
  PET_PLACE_SERVICE_STATUS_CLASSES,
  PET_PLACE_SERVICE_STATUS_LABELS,
  PET_PLACE_SERVICE_STATUS_OPTIONS,
  type PetPlaceServiceStatus,
} from "./constants";
import type { AdminPetPlaceServiceRow } from "./types";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import AdminPetPlaceServiceReviewModal from "./AdminPetPlaceServiceReviewModal";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  adminButtonClass,
  adminTheadClass,
  formatPersonName,
  surfaceClass,
} from "./ui";
import { MONO_META_CLASS, NAME_CLASS, SERVICE_STATUS_TONE, toneDot } from "./pet/petStyles";

/** Status filter with the tone dot of each status; «Todos» has none. */
const STATUS_FILTER_OPTIONS = PET_PLACE_SERVICE_STATUS_OPTIONS.map((option) => ({
  ...option,
  dot: option.value === "all" ? undefined : toneDot(SERVICE_STATUS_TONE[option.value] ?? "gray"),
}));
import { SUBSCRIPTION_STATUS } from "kadesh/constants/constans";
import { adminErrorText } from "./errors";
import { useConfirm } from "kadesh/components/shared";

export default function AdminPetPlaceServicesPanel({
  initialServiceId,
  onConsumedInitialService,
}: {
  initialServiceId?: string | null;
  onConsumedInitialService?: () => void;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PetPlaceServiceStatus | "all">(
    PET_PLACE_SERVICE_STATUS.PENDING,
  );
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const where = useMemo(() => {
    const filters: Record<string, unknown>[] = [];
    const q = debouncedSearch.trim();
    if (q) {
      filters.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          {
            requestedFor: { name: { contains: q, mode: "insensitive" } },
          },
        ],
      });
    }
    if (status !== "all") {
      filters.push({ status: { equals: status } });
    }
    if (filters.length === 0) return {};
    if (filters.length === 1) return filters[0];
    return { AND: filters };
  }, [debouncedSearch, status]);

  const queryVariables = {
    where,
    take: ADMIN_PAGE_SIZE,
    skip: (page - 1) * ADMIN_PAGE_SIZE,
  };

  const { data, loading, error, refetch } = useQuery<AdminPetPlaceServicesResponse>(
    ADMIN_PET_PLACE_SERVICES_QUERY,
    {
      variables: queryVariables,
      fetchPolicy: "network-only",
    },
  );

  const overviewVariables = {
    activeWhere: { status: { equals: SUBSCRIPTION_STATUS.ACTIVE } },
    pendingWhere: { claimStatus: { equals: PET_PLACE_CLAIM_STATUS.PENDING } },
    verifiedWhere: { verified: { equals: true } },
    pendingServiceWhere: {
      status: { equals: PET_PLACE_SERVICE_STATUS.PENDING },
    },
  };

  const [updateService] = useMutation(UPDATE_PET_PLACE_SERVICE_MUTATION, {
    refetchQueries: [
      { query: ADMIN_OVERVIEW_QUERY, variables: overviewVariables },
      "AdminNavCounts",
    ],
  });
  const [updatePetPlace] = useMutation(UPDATE_PET_PLACE_MUTATION);

  const { data: selectedData } = useQuery<{
    petPlaceService: AdminPetPlaceServiceRow | null;
  }>(ADMIN_PET_PLACE_SERVICE_QUERY, {
    variables: { id: selectedId },
    skip: !selectedId,
    fetchPolicy: "network-only",
  });

  const services = data?.petPlaceServices ?? [];
  const totalCount = data?.petPlaceServicesCount ?? 0;
  const selected =
    services.find((s) => s.id === selectedId) ??
    selectedData?.petPlaceService ??
    null;

  useApplyOnKeyChange(initialServiceId ?? "", () => {
    if (!initialServiceId) return;
    setSelectedId(initialServiceId);
  });

  useEffect(() => {
    if (!initialServiceId) return;
    onConsumedInitialService?.();
  }, [initialServiceId, onConsumedInitialService]);

  async function runApprove(service: AdminPetPlaceServiceRow, placeId: string) {
    setBusyId(service.id);
    try {
      await updateService({
        variables: {
          where: { id: service.id },
          data: {
            status: PET_PLACE_SERVICE_STATUS.APPROVED,
            requestedFor: { connect: { id: placeId } },
          },
        },
      });
      await updatePetPlace({
        variables: {
          where: { id: placeId },
          data: { services: { connect: [{ id: service.id }] } },
        },
      });
      sileo.success({
        title: "Servicio aprobado y asignado a la ficha",
      });
      setSelectedId(null);
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo aprobar el servicio",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function runReject(service: AdminPetPlaceServiceRow) {
    const confirmed = await confirm({
      title: "Rechazar servicio",
      message: "¿Rechazar este servicio? No saldrá en el catálogo ni en la ficha.",
      confirmText: "Rechazar",
    });
    if (!confirmed) return;
    setBusyId(service.id);
    try {
      await updateService({
        variables: {
          where: { id: service.id },
          data: { status: PET_PLACE_SERVICE_STATUS.REJECTED },
        },
      });
      sileo.success({ title: "Solicitud rechazada" });
      setSelectedId(null);
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo rechazar el servicio",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
    <div className="flex flex-col gap-4">
      <AdminPetPlaceServiceReviewModal
        isOpen={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        service={selected}
        busy={busyId === selectedId}
        onApprove={(placeId) =>
          selected ? runApprove(selected, placeId) : Promise.resolve()
        }
        onReject={() => (selected ? runReject(selected) : Promise.resolve())}
      />

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Buscar por servicio o clínica"
        />
        <AdminFilterChips
          label="Estado"
          options={STATUS_FILTER_OPTIONS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudieron cargar los servicios." />
      ) : loading && services.length === 0 ? (
        <AdminLoadingRows />
      ) : services.length === 0 ? (
        <AdminEmptyState
          title="No hay servicios con ese filtro"
          description="Los pedidos de dueños verificados aparecen aquí para aprobarlos."
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {services.map((service) => (
              <article key={service.id} className={`${surfaceClass} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className={cn(NAME_CLASS, "text-[15px]")}>
                      {service.name ?? "Servicio"}
                    </p>
                    <p className="text-xs text-dash-muted mt-0.5">
                      {service.requestedFor?.name ?? "Sin clínica"}
                    </p>
                  </div>
                  <AdminStatusBadge
                    label={
                      PET_PLACE_SERVICE_STATUS_LABELS[service.status ?? ""] ??
                      "Sin estado"
                    }
                    className={
                      PET_PLACE_SERVICE_STATUS_CLASSES[service.status ?? ""]
                    }
                  />
                </div>
                <p className="mt-3 text-sm text-dash-soft">
                  {formatPersonName(
                    service.requestedBy?.name,
                    service.requestedBy?.lastName,
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedId(service.id)}
                  className={adminButtonClass({ variant: "dark", className: "mt-4 w-full" })}
                >
                  Revisar
                </button>
              </article>
            ))}
          </div>

          <div className={`${surfaceClass} relative hidden md:block overflow-x-auto`}>
            <table className="min-w-[860px] w-full text-sm">
              <thead className={adminTheadClass}>
                <tr className="text-left">
                  <th className="px-4 py-3 font-medium">Servicio</th>
                  <th className="px-4 py-3 font-medium">Clínica</th>
                  <th className="px-4 py-3 font-medium">Quién lo pidió</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">Acción</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr
                    key={service.id}
                    className="border-b border-dash-line transition-colors last:border-0 hover:bg-dash-hover"
                  >
                    <td className="px-4 py-3 align-top">
                      <div className={NAME_CLASS}>
                        {service.name ?? "Servicio"}
                      </div>
                      <div className={cn(MONO_META_CLASS, "mt-0.5")}>
                        {formatDateShort(service.createdAt, false)}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      {service.requestedFor ? (
                        <div className="flex min-w-0 items-start gap-3">
                          <DashAvatar
                            name={service.requestedFor.name ?? "Clínica"}
                            tone="person"
                            toneKey={service.requestedFor.id}
                            size="sm"
                            className="rounded-[10px]"
                          />
                          <div className="min-w-0">
                            <div className="text-dash-ink">
                              {service.requestedFor.name}
                            </div>
                            <div className="text-xs text-dash-muted mt-0.5">
                              {[
                                service.requestedFor.municipality,
                                service.requestedFor.state,
                              ]
                                .filter(Boolean)
                                .join(", ") || "—"}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-dash-faint">Sin clínica</span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-dash-ink">
                        {formatPersonName(
                          service.requestedBy?.name,
                          service.requestedBy?.lastName,
                        )}
                      </div>
                      <div className={cn(MONO_META_CLASS, "mt-0.5 break-all")}>
                        {service.requestedBy?.email ?? "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <AdminStatusBadge
                        label={
                          PET_PLACE_SERVICE_STATUS_LABELS[service.status ?? ""] ??
                          "Sin estado"
                        }
                        className={
                          PET_PLACE_SERVICE_STATUS_CLASSES[service.status ?? ""]
                        }
                      />
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(service.id)}
                        className={adminButtonClass({
                          variant: service.status === PET_PLACE_SERVICE_STATUS.PENDING ? "dark" : "outline",
                          size: "sm",
                        })}
                      >
                        Revisar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalCount={totalCount}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
      {confirmDialog}
    </>
  );
}
