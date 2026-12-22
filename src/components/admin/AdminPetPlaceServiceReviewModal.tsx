"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { Note01Icon, Stethoscope02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { DashAvatar, ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import {
  ADMIN_PET_PLACE_SEARCH_QUERY,
  type AdminPetPlaceSearchRow,
} from "./queries";
import type { AdminPetPlaceServiceRow } from "./types";
import { PET_PLACE_SERVICE_STATUS } from "./constants";
import { AdminAvatar, AdminButton, AdminModal, AdminSearchInput, formatPersonName } from "./ui";
import { DATA_BOX_CLASS, MONO_META_CLASS, NAME_CLASS } from "./pet/petStyles";
import { useDebouncedValue } from "./hooks/useDebouncedValue";

function placeLabel(place: {
  name?: string | null;
  municipality?: string | null;
  state?: string | null;
}) {
  const location = [place.municipality, place.state].filter(Boolean).join(", ");
  return location ? `${place.name ?? "Clínica"} · ${location}` : (place.name ?? "Clínica");
}

export default function AdminPetPlaceServiceReviewModal({
  isOpen,
  onClose,
  service,
  busy,
  onApprove,
  onReject,
}: {
  isOpen: boolean;
  onClose: () => void;
  service: AdminPetPlaceServiceRow | null;
  busy: boolean;
  onApprove: (placeId: string) => Promise<void>;
  onReject: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<AdminPetPlaceSearchRow | null>(
    null,
  );
  const debouncedSearch = useDebouncedValue(search, 250);
  const isPending = service?.status === PET_PLACE_SERVICE_STATUS.PENDING;

  useApplyOnKeyChange(
    [
      isOpen,
      service?.id,
      service?.requestedFor?.id,
      service?.requestedFor?.name,
      service?.requestedFor?.municipality,
      service?.requestedFor?.state,
    ].join("\0"),
    () => {
      if (!isOpen || !service) {
        setSearch("");
        setSelectedPlace(null);
        return;
      }
      setSearch("");
      setSelectedPlace(service.requestedFor ?? null);
    },
  );

  const searchWhere = useMemo(() => {
    const q = debouncedSearch.trim();
    if (q.length < 2) return null;
    return {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { municipality: { contains: q, mode: "insensitive" as const } },
      ],
    };
  }, [debouncedSearch]);

  const { data: searchData, loading: searchLoading } = useQuery<{
    petPlaces: AdminPetPlaceSearchRow[];
  }>(ADMIN_PET_PLACE_SEARCH_QUERY, {
    variables: { where: searchWhere ?? {}, take: 12 },
    skip: !isOpen || !searchWhere,
    fetchPolicy: "network-only",
  });

  const results = searchData?.petPlaces ?? [];

  const footer = service ? (
    isPending ? (
      <>
        <AdminButton variant="danger-outline" disabled={busy} onClick={onReject} className="w-full sm:w-auto">
          Rechazar solicitud
        </AdminButton>
        <AdminButton
          variant="dark"
          disabled={busy || !selectedPlace?.id}
          onClick={() => (selectedPlace?.id ? onApprove(selectedPlace.id) : Promise.resolve())}
          className="w-full sm:w-auto"
        >
          {busy ? "Guardando..." : "Aprobar y asignar a la ficha"}
        </AdminButton>
      </>
    ) : (
      <p className="mr-auto text-sm text-dash-muted">Esta solicitud ya se resolvió.</p>
    )
  ) : null;

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      ariaLabel={service ? `Revisar ${service.name ?? "servicio"}` : "Revisar servicio"}
      title={
        service ? (
          <span className="font-k-display tracking-[-0.02em]">{service.name ?? "Servicio"}</span>
        ) : (
          <span className="block h-7 w-48 rounded-full dash-shimmer" />
        )
      }
      subtitle={
        service ? (
          <span className="font-k-mono text-[0.78rem]">Pedido {formatDateShort(service.createdAt, false)}</span>
        ) : undefined
      }
      footer={footer}
    >
      {!service ? (
        <div className="space-y-3" aria-hidden>
          <div className="h-24 rounded-[14px] dash-shimmer" />
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <section>
            <h4 className={cn(META_CLASS, "mb-2.5 flex items-center gap-2")}>
              <ToneIcon icon={UserIcon} tone="blue" size="card" />
              Quién lo pidió
            </h4>
            <div className={cn(DATA_BOX_CLASS, "flex items-center gap-3")}>
              <AdminAvatar name={service.requestedBy?.name} lastName={service.requestedBy?.lastName} size={40} />
              <div className="min-w-0">
                <p className={cn(NAME_CLASS, "text-sm")}>
                  {formatPersonName(service.requestedBy?.name, service.requestedBy?.lastName)}
                </p>
                {service.requestedBy?.email ? (
                  <p className={cn(MONO_META_CLASS, "mt-0.5 break-all")}>{service.requestedBy.email}</p>
                ) : null}
              </div>
            </div>
          </section>

          <section>
            <h4 className={cn(META_CLASS, "mb-2.5 flex items-center gap-2")}>
              <ToneIcon icon={Note01Icon} tone="gray" size="card" />
              Descripción
            </h4>
            <p className="min-h-16 whitespace-pre-wrap rounded-[14px] border border-dash-line p-3.5 text-sm leading-relaxed text-dash-soft">
              {service.description?.trim() || "No dejó descripción."}
            </p>
          </section>

          {isPending ? (
            <section>
              <h4 className={cn(META_CLASS, "flex items-center gap-2")}>
                <ToneIcon icon={Stethoscope02Icon} tone="teal" size="card" />
                Asignar a la ficha
              </h4>
              <p className="mb-3 mt-1.5 text-xs text-dash-muted">
                Al aprobarlo entra al catálogo y se marca en esta clínica.
              </p>
              {selectedPlace ? (
                <div className="mb-3 flex items-center gap-3 rounded-[14px] border-[1.5px] border-dash-ink bg-dash-surface-2 px-3.5 py-3">
                  <DashAvatar
                    name={selectedPlace.name ?? "Clínica"}
                    tone="person"
                    toneKey={selectedPlace.id}
                    size="md"
                    className="rounded-[14px]"
                  />
                  <div className="min-w-0">
                    <p className={cn(NAME_CLASS, "text-sm")}>{selectedPlace.name ?? "Clínica"}</p>
                    <p className="mt-0.5 text-xs text-dash-muted">
                      {[selectedPlace.municipality, selectedPlace.state].filter(Boolean).join(", ") || "Sin ubicación"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mb-3 text-sm text-dash-muted">Elige la clínica a la que se va a conectar.</p>
              )}
              <AdminSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Buscar otra clínica por nombre o municipio"
              />
              {searchWhere ? (
                <ul className="mt-2 max-h-48 divide-y divide-dash-line overflow-y-auto rounded-[14px] border border-dash-line">
                  {searchLoading ? (
                    <li className="px-3.5 py-3 text-sm text-dash-muted">Buscando...</li>
                  ) : results.length === 0 ? (
                    <li className="px-3.5 py-3 text-sm text-dash-muted">No hay clínicas con ese nombre.</li>
                  ) : (
                    results.map((place) => (
                      <li key={place.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPlace(place);
                            setSearch("");
                          }}
                          className={cn(
                            "w-full cursor-pointer px-3.5 py-3 text-left text-sm text-dash-ink transition-colors hover:bg-dash-hover",
                            FOCUS_RING_CLASS,
                          )}
                        >
                          {placeLabel(place)}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>
      )}
    </AdminModal>
  );
}
