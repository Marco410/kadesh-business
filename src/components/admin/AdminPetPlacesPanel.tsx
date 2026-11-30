"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Call02Icon,
  Edit02Icon,
  Link01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import {
  ADMIN_OVERVIEW_QUERY,
  ADMIN_PET_PLACE_QUERY,
  ADMIN_PET_PLACES_QUERY,
  UPDATE_PET_PLACE_MUTATION,
  VERIFY_PET_PLACE_MUTATION,
  type AdminPetPlacesResponse,
} from "./queries";
import {
  ADMIN_PAGE_SIZE,
  PET_PLACE_CLAIM_STATUS,
  PET_PLACE_CLAIM_STATUS_CLASSES,
  PET_PLACE_CLAIM_STATUS_LABELS,
  PET_PLACE_CLAIM_STATUS_OPTIONS,
  PET_PLACE_PIPELINE_OPTIONS,
  PET_PLACE_SERVICE_STATUS,
  petPlacePublicUrl,
  type PetPlaceClaimStatus,
} from "./constants";
import type { AdminPetPlaceRow } from "./types";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import AdminPetPlaceEditor from "./AdminPetPlaceEditor";
import AdminPetPlaceReviewModal from "./AdminPetPlaceReviewModal";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "./ui";
import {
  PIPELINE_STATUS,
  PIPELINE_STATUS_COLORS,
  SUBSCRIPTION_STATUS,
} from "kadesh/constants/constans";
import { adminErrorText } from "./errors";
import { useConfirm } from "kadesh/components/shared";
import { formatShortDateMx } from "kadesh/utils/format-date";
import PetPlaceInvitationModal from "./pet/whatsapp-invitation/PetPlaceInvitationModal";
import PetPlaceBulkInvitationModal from "./pet/whatsapp-invitation/PetPlaceBulkInvitationModal";
import { invitationBlockReason } from "./pet/whatsapp-invitation/helpers";

const fieldClass =
  "h-11 w-full rounded-xl border border-dash-line bg-dash-surface px-3 text-sm text-dash-ink placeholder:text-dash-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400";

const actionIconClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dash-line text-dash-soft hover:border-orange-300 dark:hover:border-orange-500 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400";

async function copyText(value: string) {
  await navigator.clipboard.writeText(value);
}

function PlaceActionButtons({
  place,
  onReview,
  onEdit,
  onInvite,
  inviting,
  fullWidthReview = false,
}: {
  place: AdminPetPlaceRow;
  onReview: () => void;
  onEdit: () => void;
  onInvite: () => void;
  /** An invitation to this vet is being sent (single or bulk). */
  inviting: boolean;
  fullWidthReview?: boolean;
}) {
  const inviteBlocked = invitationBlockReason(place);
  const inviteTitle = inviting
    ? "Enviando invitación…"
    : inviteBlocked ?? "Enviar invitación por WhatsApp";

  async function copyLink() {
    try {
      await copyText(petPlacePublicUrl(place));
      sileo.success({ title: "Enlace copiado" });
    } catch {
      sileo.error({ title: "No se pudo copiar el enlace" });
    }
  }

  async function copyPhone() {
    const phone = place.phone?.trim();
    if (!phone) {
      sileo.warning({ title: "Esta ficha no tiene teléfono" });
      return;
    }
    try {
      await copyText(phone);
      sileo.success({
        title: "Teléfono copiado",
        description: phone,
      });
    } catch {
      sileo.error({
        title: "No se pudo copiar el teléfono",
        description: phone,
      });
    }
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${
        fullWidthReview ? "w-full" : "justify-end"
      }`}
    >
      <button
        type="button"
        onClick={() => void copyLink()}
        className={actionIconClass}
        aria-label={`Copiar enlace de ${place.name}`}
        title="Copiar enlace"
      >
        <HugeiconsIcon icon={Link01Icon} size={18} />
      </button>
      <button
        type="button"
        onClick={() => void copyPhone()}
        disabled={!place.phone?.trim()}
        className={actionIconClass}
        aria-label={
          place.phone?.trim()
            ? `Ver y copiar teléfono de ${place.name}: ${place.phone}`
            : `${place.name} no tiene teléfono`
        }
        title={place.phone?.trim() || "Sin teléfono"}
      >
        <HugeiconsIcon icon={Call02Icon} size={18} />
      </button>
      {/* The wrapper carries the tooltip: a disabled button gets no hover events. */}
      <span title={inviteTitle} className="inline-flex">
        <button
          type="button"
          onClick={onInvite}
          disabled={Boolean(inviteBlocked) || inviting}
          className={actionIconClass}
          aria-label={`${inviteTitle}: ${place.name}`}
        >
          <HugeiconsIcon icon={WhatsappIcon} size={18} />
        </button>
      </span>
      <button
        type="button"
        onClick={onEdit}
        className={actionIconClass}
        aria-label={`Editar ${place.name}`}
        title="Editar ficha"
      >
        <HugeiconsIcon icon={Edit02Icon} size={18} />
      </button>
      <button
        type="button"
        onClick={onReview}
        className={
          fullWidthReview
            ? "h-11 flex-1 rounded-full bg-orange-500 text-white text-sm font-semibold cursor-pointer"
            : "h-11 rounded-full border border-dash-line px-4 text-xs font-semibold hover:border-orange-300 cursor-pointer"
        }
      >
        Revisar
      </button>
    </div>
  );
}

/** Selection for «Enviar invitación a seleccionadas»; disabled (with the reason) if it can't be invited. */
function InviteCheckbox({
  place,
  checked,
  onToggle,
}: {
  place: AdminPetPlaceRow;
  checked: boolean;
  onToggle: () => void;
}) {
  const blocked = invitationBlockReason(place);
  return (
    <span title={blocked ?? "Seleccionar para invitar por WhatsApp"} className="inline-flex">
      <input
        type="checkbox"
        checked={!blocked && checked}
        disabled={Boolean(blocked)}
        onChange={onToggle}
        aria-label={`Seleccionar ${place.name} para invitar por WhatsApp`}
        className="mt-1 size-4 cursor-pointer accent-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
      />
    </span>
  );
}

/** «No le interesa» tag, or when the last invitation went out. */
function InvitationStatusLine({ place }: { place: AdminPetPlaceRow }) {
  if (place.whatsappInvitationDeclinedAt) {
    return (
      <div className="mt-1.5">
        <AdminStatusBadge label="No le interesa" tone="danger" />
      </div>
    );
  }
  if (place.whatsappInvitationSentAt) {
    return (
      <p className="mt-1 text-xs text-dash-muted">
        Invitación WhatsApp: {formatShortDateMx(place.whatsappInvitationSentAt)}
      </p>
    );
  }
  return null;
}

function PipelineSelect({
  place,
  disabled,
  onChange,
  className = "",
}: {
  place: AdminPetPlaceRow;
  disabled: boolean;
  onChange: (place: AdminPetPlaceRow, value: string) => void;
  className?: string;
}) {
  const value = place.pipelineStatus ?? PIPELINE_STATUS.DETECTADO;
  return (
    <select
      aria-label={`Pipeline de ${place.name}`}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(place, e.target.value)}
      className={`h-11 sm:h-9 rounded-lg border-0 px-2 text-xs font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60 ${
        PIPELINE_STATUS_COLORS[value] ?? ""
      } ${className}`}
    >
      {Object.values(PIPELINE_STATUS).map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

/** `?estado=` con un estado de reclamo válido (p. ej. "pending" desde el Resumen de Kadesh Pet). */
function initialClaimStatus(value: string | null): PetPlaceClaimStatus | "all" {
  const match = PET_PLACE_CLAIM_STATUS_OPTIONS.find((option) => option.value === value);
  return match ? match.value : "all";
}

/**
 * Kadesh Pet → Veterinarias: fichas del directorio con filtros, revisión de reclamos, pipeline y
 * edición. La navegación entre vistas de Kadesh Pet vive en `pet/AdminPetSection`.
 */
export default function AdminPetPlacesPanel({
  initialPlaceId,
  onConsumedInitialPlace,
}: {
  initialPlaceId?: string | null;
  onConsumedInitialPlace?: () => void;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PetPlaceClaimStatus | "all">(() =>
    initialClaimStatus(searchParams.get("estado")),
  );
  const [city, setCity] = useState("");
  const [pipeline, setPipeline] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inviteId, setInviteId] = useState<string | null>(null);
  const [invitingIds, setInvitingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [checkedIds, setCheckedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [bulkPlaces, setBulkPlaces] = useState<AdminPetPlaceRow[] | null>(null);
  const debouncedSearch = useDebouncedValue(search);
  const debouncedCity = useDebouncedValue(city);

  const where = useMemo(() => {
    const filters: Record<string, unknown>[] = [];
    const q = debouncedSearch.trim();
    if (q) {
      filters.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { municipality: { contains: q, mode: "insensitive" } },
          { state: { contains: q, mode: "insensitive" } },
        ],
      });
    }
    const cityQuery = debouncedCity.trim();
    if (cityQuery) {
      filters.push({
        municipality: { contains: cityQuery, mode: "insensitive" },
      });
    }
    if (status !== "all") {
      filters.push({ claimStatus: { equals: status } });
    }
    if (pipeline !== "all") {
      filters.push({ pipelineStatus: { equals: pipeline } });
    }
    if (filters.length === 0) return {};
    if (filters.length === 1) return filters[0];
    return { AND: filters };
  }, [debouncedSearch, debouncedCity, status, pipeline]);

  const queryVariables = {
    where,
    take: ADMIN_PAGE_SIZE,
    skip: (page - 1) * ADMIN_PAGE_SIZE,
  };

  const { data, loading, error, refetch } = useQuery<AdminPetPlacesResponse>(
    ADMIN_PET_PLACES_QUERY,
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

  const [verifyPetPlace] = useMutation(VERIFY_PET_PLACE_MUTATION, {
    refetchQueries: [{ query: ADMIN_OVERVIEW_QUERY, variables: overviewVariables }, "AdminNavCounts"],
  });
  const [updatePetPlace] = useMutation(UPDATE_PET_PLACE_MUTATION, {
    refetchQueries: [{ query: ADMIN_OVERVIEW_QUERY, variables: overviewVariables }, "AdminNavCounts"],
  });

  const { data: selectedData } = useQuery<{ petPlace: AdminPetPlaceRow | null }>(
    ADMIN_PET_PLACE_QUERY,
    {
      variables: { id: selectedId },
      skip: !selectedId,
      fetchPolicy: "network-only",
    },
  );

  const places = data?.petPlaces ?? [];
  const totalCount = data?.petPlacesCount ?? 0;
  const selected =
    places.find((p) => p.id === selectedId) ??
    selectedData?.petPlace ??
    null;

  // A new page or filter shows other rows: the selection for the bulk invitation starts over.
  useApplyOnKeyChange(`${page}|${JSON.stringify(where)}`, () => {
    setCheckedIds(new Set());
  });

  const invitePlace = places.find((p) => p.id === inviteId) ?? null;
  const invitablePlaces = places.filter((p) => !invitationBlockReason(p));
  const checkedPlaces = invitablePlaces.filter((p) => checkedIds.has(p.id));
  const allInvitableChecked =
    invitablePlaces.length > 0 && checkedPlaces.length === invitablePlaces.length;

  function setInviting(placeId: string, sending: boolean) {
    setInvitingIds((prev) => {
      const next = new Set(prev);
      if (sending) next.add(placeId);
      else next.delete(placeId);
      return next;
    });
  }

  function toggleChecked(placeId: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(placeId)) next.delete(placeId);
      else next.add(placeId);
      return next;
    });
  }

  function toggleAllChecked() {
    setCheckedIds(
      allInvitableChecked ? new Set() : new Set(invitablePlaces.map((p) => p.id)),
    );
  }

  useApplyOnKeyChange(initialPlaceId ?? "", () => {
    if (!initialPlaceId) return;
    setSelectedId(initialPlaceId);
  });

  useEffect(() => {
    if (!initialPlaceId) return;
    onConsumedInitialPlace?.();
  }, [initialPlaceId, onConsumedInitialPlace]);

  async function runVerify(place: AdminPetPlaceRow, approved: boolean) {
    if (!approved) {
      const confirmed = await confirm({
        title: "Rechazar solicitud",
        message: "¿Rechazar esta solicitud? La ficha vuelve a quedar disponible y se suelta al solicitante.",
        confirmText: "Rechazar",
      });
      if (!confirmed) return;
    }
    setBusyId(place.id);
    try {
      const { data: result } = await verifyPetPlace({
        variables: { input: { petPlaceId: place.id, approved } },
      });
      const payload = result?.verifyPetPlace;
      if (!payload?.success) {
        sileo.error({
          title: approved ? "No se pudo verificar" : "No se pudo rechazar",
          description: payload?.message ?? "Intenta de nuevo.",
        });
        return;
      }
      sileo.success({ title: payload.message });
      setSelectedId(null);
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo actualizar la ficha",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function changePipeline(place: AdminPetPlaceRow, value: string) {
    if (value === place.pipelineStatus) return;
    setBusyId(place.id);
    try {
      await updatePetPlace({
        variables: {
          where: { id: place.id },
          data: { pipelineStatus: value },
        },
      });
      sileo.success({ title: "Pipeline actualizado" });
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo cambiar el pipeline",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function runUnverify(place: AdminPetPlaceRow) {
    const confirmed = await confirm({
      title: "Quitar verificación",
      message: "¿Quitar la verificación? El dueño dejará de poder editar la ficha hasta que la apruebes otra vez.",
      confirmText: "Quitar verificación",
    });
    if (!confirmed) return;
    setBusyId(place.id);
    try {
      await updatePetPlace({
        variables: {
          where: { id: place.id },
          data: { verified: false },
        },
      });
      sileo.success({ title: "Se quitó la verificación" });
      setSelectedId(null);
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo quitar la verificación",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
    <div className="flex flex-col gap-4">
      <AdminPetPlaceReviewModal
        isOpen={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        place={selected}
        busy={busyId === selectedId}
        onVerify={() => (selected ? runVerify(selected, true) : Promise.resolve())}
        onReject={() => (selected ? runVerify(selected, false) : Promise.resolve())}
        onUnverify={() => (selected ? runUnverify(selected) : Promise.resolve())}
      />
      <PetPlaceInvitationModal
        place={invitePlace}
        onClose={() => setInviteId(null)}
        onSendingChange={setInviting}
        onSent={() => {
          void refetch();
        }}
      />
      <PetPlaceBulkInvitationModal
        places={bulkPlaces}
        onClose={() => setBulkPlaces(null)}
        onSendingChange={setInviting}
        onFinished={() => {
          setCheckedIds(new Set());
          void refetch();
        }}
      />
      <AdminPetPlaceEditor
        placeId={editId}
        onClose={() => setEditId(null)}
        onSaved={() => {
          void refetch();
        }}
      />

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Buscar por nombre o municipio"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="sr-only">Filtrar por ciudad</span>
            <input
              type="search"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              placeholder="Ciudad o municipio"
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="sr-only">Filtrar por pipeline</span>
            <select
              value={pipeline}
              onChange={(e) => {
                setPipeline(e.target.value);
                setPage(1);
              }}
              className={`${fieldClass} cursor-pointer`}
            >
              {PET_PLACE_PIPELINE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === "all"
                    ? "Pipeline: todos"
                    : option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <AdminFilterChips
          label="Estado"
          options={PET_PLACE_CLAIM_STATUS_OPTIONS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudieron cargar las veterinarias." />
      ) : loading && places.length === 0 ? (
        <AdminLoadingRows />
      ) : places.length === 0 ? (
        <AdminEmptyState
          title="No hay fichas con ese filtro"
          description="Cambia el estado, el pipeline o busca por nombre o ciudad."
        />
      ) : (
        <>
          {checkedPlaces.length > 0 ? (
            <div className="flex flex-col gap-2 rounded-2xl border border-dash-line bg-dash-surface-2/60 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-dash-soft">
                {checkedPlaces.length} seleccionada{checkedPlaces.length === 1 ? "" : "s"}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setCheckedIds(new Set())}
                  className="h-11 rounded-full px-4 text-sm font-semibold text-dash-soft hover:bg-dash-hover cursor-pointer"
                >
                  Quitar selección
                </button>
                <button
                  type="button"
                  onClick={() => setBulkPlaces(checkedPlaces)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600 cursor-pointer"
                >
                  <HugeiconsIcon icon={WhatsappIcon} size={18} />
                  Enviar invitación a seleccionadas
                </button>
              </div>
            </div>
          ) : null}
          <div className="flex flex-col gap-3 md:hidden">
            {places.map((place) => (
              <article key={place.id} className={`${surfaceClass} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <InviteCheckbox
                      place={place}
                      checked={checkedIds.has(place.id)}
                      onToggle={() => toggleChecked(place.id)}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-dash-ink">
                        {place.name}
                      </p>
                      <p className="text-xs text-dash-muted mt-0.5">
                        {[place.municipality, place.state]
                          .filter(Boolean)
                          .join(", ") || "Sin ubicación"}
                      </p>
                      <InvitationStatusLine place={place} />
                    </div>
                  </div>
                  <AdminStatusBadge
                    label={
                      PET_PLACE_CLAIM_STATUS_LABELS[place.claimStatus ?? ""] ??
                      "Sin estado"
                    }
                    className={
                      PET_PLACE_CLAIM_STATUS_CLASSES[place.claimStatus ?? ""]
                    }
                  />
                </div>
                <p className="mt-3 text-sm text-dash-soft">
                  {place.user
                    ? formatPersonName(place.user.name, place.user.lastName)
                    : "Sin solicitante"}
                </p>
                <PipelineSelect
                  place={place}
                  disabled={busyId === place.id}
                  onChange={changePipeline}
                  className="mt-3 w-full"
                />
                {place.phone?.trim() ? (
                  <p className="mt-2 text-sm text-dash-muted">
                    Tel. {place.phone}
                  </p>
                ) : null}
                <div className="mt-4">
                  <PlaceActionButtons
                    place={place}
                    onReview={() => setSelectedId(place.id)}
                    onEdit={() => setEditId(place.id)}
                    onInvite={() => setInviteId(place.id)}
                    inviting={invitingIds.has(place.id)}
                    fullWidthReview
                  />
                </div>
              </article>
            ))}
          </div>

          <div className={`${surfaceClass} hidden md:block overflow-x-auto`}>
            <table className="min-w-[1080px] w-full text-sm">
              <thead>
                <tr className="text-left text-dash-muted border-b border-dash-line text-[12px] font-semibold uppercase tracking-[0.04em] bg-dash-surface-2/60">
                  <th className="w-12 py-3 pl-4">
                    <input
                      type="checkbox"
                      checked={allInvitableChecked}
                      disabled={invitablePlaces.length === 0}
                      onChange={toggleAllChecked}
                      aria-label="Seleccionar todas las que se pueden invitar"
                      title="Seleccionar las que se pueden invitar por WhatsApp"
                      className="size-4 cursor-pointer accent-orange-500 disabled:cursor-not-allowed"
                    />
                  </th>
                  <th className="px-4 py-3">Clínica</th>
                  <th className="px-4 py-3">Solicitante</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Pipeline</th>
                  <th className="px-4 py-3">Verificada</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {places.map((place) => (
                  <tr
                    key={place.id}
                    className="border-b border-dash-line last:border-0"
                  >
                    <td className="w-12 py-3 pl-4 align-top">
                      <InviteCheckbox
                        place={place}
                        checked={checkedIds.has(place.id)}
                        onToggle={() => toggleChecked(place.id)}
                      />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="font-semibold text-dash-ink">
                        {place.name}
                      </div>
                      <div className="text-xs text-dash-muted mt-0.5">
                        {[place.municipality, place.state]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </div>
                      <InvitationStatusLine place={place} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      {place.user ? (
                        <>
                          <div className="text-dash-ink">
                            {formatPersonName(
                              place.user.name,
                              place.user.lastName,
                            )}
                          </div>
                          <div className="text-xs text-dash-muted mt-0.5">
                            {place.user.email ?? "—"}
                          </div>
                        </>
                      ) : (
                        <span className="text-dash-faint">Sin solicitante</span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <AdminStatusBadge
                        label={
                          PET_PLACE_CLAIM_STATUS_LABELS[place.claimStatus ?? ""] ??
                          "Sin estado"
                        }
                        className={
                          PET_PLACE_CLAIM_STATUS_CLASSES[place.claimStatus ?? ""]
                        }
                      />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <PipelineSelect
                        place={place}
                        disabled={busyId === place.id}
                        onChange={changePipeline}
                      />
                    </td>
                    <td className="px-4 py-3 align-top text-sm text-dash-ink">
                      {place.verified ? "Sí" : "No"}
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <PlaceActionButtons
                        place={place}
                        onReview={() => setSelectedId(place.id)}
                        onEdit={() => setEditId(place.id)}
                        onInvite={() => setInviteId(place.id)}
                        inviting={invitingIds.has(place.id)}
                      />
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
