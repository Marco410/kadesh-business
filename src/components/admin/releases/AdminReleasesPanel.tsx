"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { TONE_FILL_CLASS, TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminStatusBadge,
  surfaceClass,
} from "../ui";
import ReleaseEditor from "./ReleaseEditor";
import { ADMIN_RELEASES_QUERY, type AdminRelease, type AdminReleasesResponse } from "./releases-queries";
import {
  RELEASE_PRODUCT_FILTERS,
  RELEASE_PRODUCT_LABELS,
  RELEASE_STATUS_FILTERS,
} from "./constants";
import { adminErrorText } from "../errors";
import { tonePill } from "../clients/clientsStyles";
import {
  PUBLISH_STATE_TONE,
  productDot,
  productTone,
  releaseEmailTone,
  type PublishState,
} from "../contentStyles";

const STATUS_OPTIONS = RELEASE_STATUS_FILTERS.map((option) => ({
  ...option,
  dot:
    option.value === "publicadas"
      ? TONE_FILL_CLASS.green
      : option.value === "borradores"
        ? TONE_FILL_CLASS.gray
        : undefined,
}));

const PRODUCT_OPTIONS = RELEASE_PRODUCT_FILTERS.map((option) => ({
  ...option,
  dot: option.value === "todos" ? undefined : productDot(option.value),
}));

function emailLine(release: AdminRelease): string {
  if (release.emailedAt) return `Correo enviado el ${formatDateShort(release.emailedAt, false)}`;
  if (!release.notifyByEmail) return "Sin correo";
  return release.isPublished ? "Publicada sin correo" : "Mandará correo al publicar";
}

/**
 * Operaciones → Novedades: lo nuevo de la plataforma (`SystemRelease`). Lo publicado sale en
 * Novedades del panel del cliente (y en Pet si aplica); los borradores solo los ve Kadesh.
 */
export default function AdminReleasesPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const status = RELEASE_STATUS_FILTERS.find((f) => f.value === searchParams.get("estado"))?.value ?? "todas";
  const product = RELEASE_PRODUCT_FILTERS.find((f) => f.value === searchParams.get("producto"))?.value ?? "todos";
  // `?nuevo=1` (desde "+ Nuevo" de la barra) abre el editor vacío al llegar.
  const [editing, setEditing] = useState<AdminRelease | "new" | null>(() =>
    searchParams.get("nuevo") ? "new" : null,
  );

  const where = useMemo(() => {
    const filter: Record<string, unknown> = {};
    if (status === "publicadas") filter.isPublished = { equals: true };
    if (status === "borradores") filter.isPublished = { equals: false };
    if (product !== "todos") filter.product = { equals: product };
    return filter;
  }, [status, product]);
  const { data, loading, error, refetch } = useQuery<AdminReleasesResponse>(ADMIN_RELEASES_QUERY, {
    variables: { where },
    fetchPolicy: "cache-and-network",
  });
  const releases = data?.systemReleases ?? [];

  return (
    <div className="flex flex-col gap-4" data-tour="admin-novedades">
      <div className={cn(surfaceClass, "flex items-start gap-3 p-4 text-sm text-dash-soft sm:p-5")}>
        <ToneIcon icon={InformationCircleIcon} tone="violet" />
        <div className="min-w-0">
          <p className="font-k-display font-semibold tracking-[-0.01em] text-dash-ink">Cómo funciona</p>
          <p className="mt-1 leading-relaxed">
            Escribe lo nuevo de la plataforma con palabras de tus clientes. Guárdalo como borrador
            mientras lo revisas; al publicarlo aparece en Novedades del panel y, si lo dejas marcado,
            se manda un correo a las personas de ese producto una sola vez. Editar una novedad ya
            publicada no vuelve a mandar correo.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <AdminFilterChips
            label="Estado"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setParams({ estado: value === "todas" ? null : value })}
          />
          <AdminFilterChips
            label="Producto"
            options={PRODUCT_OPTIONS}
            value={product}
            onChange={(value) => setParams({ producto: value === "todos" ? null : value })}
          />
        </div>
        {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
        <AdminButton variant="dark" icon={Add01Icon} onClick={() => setEditing("new")} className="shrink-0">
          Nueva novedad
        </AdminButton>
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && releases.length === 0 ? (
        <AdminLoadingRows rows={5} />
      ) : releases.length === 0 ? (
        <AdminEmptyState
          title="No hay novedades con estos filtros"
          description="Crea la primera con Nueva novedad."
        />
      ) : (
        <ul className={cn(surfaceClass, "divide-y divide-dash-line overflow-hidden")}>
          {releases.map((release) => {
            const state: PublishState = release.isPublished ? "published" : "draft";
            return (
              <li key={release.id}>
                <button
                  type="button"
                  onClick={() => setEditing(release)}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-dash-hover sm:items-center sm:gap-4 sm:px-5",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-7 min-w-[4.5rem] shrink-0 items-center justify-center rounded-[8px] px-2 font-k-mono text-xs font-semibold tabular-nums",
                      release.isPublished ? TONE_TILE_CLASS.violet : TONE_TILE_CLASS.gray,
                    )}
                  >
                    v{release.version}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                      {release.title?.trim() || `Versión ${release.version}`}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-k-mono text-[0.72rem] text-dash-muted">
                      <span>{formatDateShort(release.releasedAt, false)}</span>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-start gap-1.5">
                        <span
                          aria-hidden
                          className={cn("mt-[0.3rem] size-2 shrink-0 rounded-full", TONE_FILL_CLASS[releaseEmailTone(release)])}
                        />
                        {emailLine(release)}
                      </span>
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">
                      <ReleasePills release={release} state={state} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
                    <ReleasePills release={release} state={state} />
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="mt-1 shrink-0 text-dash-faint sm:mt-0" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editing ? (
        <ReleaseEditor
          key={editing === "new" ? "new" : editing.id}
          release={editing === "new" ? null : editing}
          open
          onClose={() => {
            setEditing(null);
            if (searchParams.get("nuevo")) setParams({ nuevo: null });
          }}
          onSaved={() => void refetch()}
        />
      ) : null}
    </div>
  );
}

/** Status pill (published green, draft gray) and product pill (Negocios orange tint, Pet blue, both gray). */
function ReleasePills({ release, state }: { release: AdminRelease; state: PublishState }) {
  return (
    <>
      <AdminStatusBadge
        label={release.isPublished ? "Publicada" : "Borrador"}
        className={tonePill(PUBLISH_STATE_TONE[state])}
      />
      <AdminStatusBadge
        label={RELEASE_PRODUCT_LABELS[release.product] ?? release.product}
        className={tonePill(productTone(release.product))}
      />
    </>
  );
}
