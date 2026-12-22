"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bone01Icon,
  Edit02Icon,
  EyeIcon,
  FavouriteIcon,
  Comment01Icon,
  LinkSquare02Icon,
  Facebook01Icon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  adminSelectClass,
  formatPersonName,
} from "../ui";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import {
  ICON_BUTTON_CLASS,
  LIST_CLASS,
  MONO_META_CLASS,
  NAME_CLASS,
  STAT_INLINE_CLASS,
  THUMB_CLASS,
  THUMB_EMPTY_CLASS,
} from "../pet/petStyles";
import {
  ADMIN_ANIMALS_QUERY,
  ADMIN_PUBLISH_ANIMAL_TO_FACEBOOK_MUTATION,
  ANIMAL_TYPES_QUERY,
  type AdminActionResult,
  type AdminAnimalRow,
  type AdminAnimalsResponse,
} from "./queries";
import {
  ADMIN_ANIMALS_PAGE_SIZE,
  ANIMAL_TYPE_LABELS,
  ANIMAL_STATUS_CLASS,
  ANIMAL_STATUS_DEFAULT_CLASS,
  ANIMAL_STATUS_FILTER_OPTIONS,
  ANIMAL_STATUS_LABELS,
  CREATOR_FILTER_API,
  CREATOR_FILTER_OPTIONS,
  FACEBOOK_FILTER_API,
  FACEBOOK_FILTER_OPTIONS,
  petAnimalEditUrl,
  petAnimalUrl,
  type AnimalCreatorFilter,
  type AnimalFacebookFilter,
} from "./constants";
import AdminAnimalDetailDrawer from "./AdminAnimalDetailDrawer";
import { adminErrorText } from "../errors";
import { useConfirm } from "kadesh/components/shared";

const selectClass = cn(adminSelectClass, "sm:w-auto sm:min-w-44");

const iconButton = ICON_BUTTON_CLASS;

function parseFacebookFilter(value: string | null): AnimalFacebookFilter {
  return FACEBOOK_FILTER_OPTIONS.find((option) => option.value === value)?.value ?? "todos";
}

function parseStatusFilter(value: string | null): string {
  return value && value in ANIMAL_STATUS_LABELS ? value : "";
}

/**
 * Kadesh Pet → Animales: todos los animales (de usuarios y del admin) con filtros, estadísticas
 * y acciones: ver detalle, editar en Kadesh Pet, abrir la ficha pública y publicar en Facebook.
 * El animal abierto vive en `?animal=` para que la campana pueda llevar directo a él.
 * `?estado=` (valor de la bitácora) y `?facebook=` (`pendiente` / `publicado`) fijan los filtros
 * iniciales.
 */
export default function AdminAnimalsPanel() {
  const [confirm, confirmDialog] = useConfirm();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("animal");

  const [search, setSearch] = useState("");
  const [animalTypeId, setAnimalTypeId] = useState("");
  const [creator, setCreator] = useState<AnimalCreatorFilter>("todos");
  // Filtros iniciales desde la URL: el Resumen de Kadesh Pet abre la lista ya filtrada.
  const [facebook, setFacebook] = useState<AnimalFacebookFilter>(() =>
    parseFacebookFilter(searchParams.get("facebook")),
  );
  const [status, setStatus] = useState(() => parseStatusFilter(searchParams.get("estado")));
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 300);

  const variables = useMemo(
    () => ({
      search: debouncedSearch.trim() || null,
      animalTypeId: animalTypeId || null,
      creator: CREATOR_FILTER_API[creator],
      facebook: FACEBOOK_FILTER_API[facebook],
      status: status || null,
      take: ADMIN_ANIMALS_PAGE_SIZE,
      skip: (page - 1) * ADMIN_ANIMALS_PAGE_SIZE,
    }),
    [animalTypeId, creator, debouncedSearch, facebook, page, status],
  );

  const { data, loading, error, refetch } = useQuery<AdminAnimalsResponse>(ADMIN_ANIMALS_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  const { data: typesData } = useQuery<{ animalTypes: Array<{ id: string; name: string }> }>(
    ANIMAL_TYPES_QUERY,
  );
  const [publish] = useMutation<{ adminPublishAnimalToFacebook: AdminActionResult }>(
    ADMIN_PUBLISH_ANIMAL_TO_FACEBOOK_MUTATION,
  );
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const rows = data?.adminAnimals.items ?? [];
  const total = data?.adminAnimals.total ?? 0;

  const setSelected = useCallback(
    (id: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (id) params.set("animal", id);
      else params.delete("animal");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const publishToFacebook = useCallback(
    async (row: AdminAnimalRow) => {
      const force = Boolean(row.facebookPublishedAt);
      if (
        force &&
        !(await confirm({
          title: "Publicar otra vez",
          message: `"${row.name}" ya está en Facebook. ¿Publicarlo otra vez?`,
          confirmText: "Publicar",
          tone: "neutral",
        }))
      ) {
        return;
      }
      setPublishingId(row.id);
      try {
        const { data: result } = await publish({ variables: { animalId: row.id, force } });
        const outcome = result?.adminPublishAnimalToFacebook;
        if (outcome?.success) sileo.success({ title: outcome.message });
        else sileo.error({ title: "No se publicó", description: outcome?.message });
        await refetch();
      } catch (err) {
        sileo.error({
          title: "No se publicó",
          description: adminErrorText(err, "Intenta de nuevo."),
        });
      } finally {
        setPublishingId(null);
      }
    },
    [confirm, publish, refetch],
  );

  return (
    <>
    <div className="flex flex-col gap-4">
      <AdminAnimalDetailDrawer
        animalId={selectedId}
        onClose={() => setSelected(null)}
        onPublish={publishToFacebook}
        publishing={Boolean(selectedId && publishingId === selectedId)}
        onChanged={() => void refetch()}
      />

      <AdminSearchInput
        value={search}
        onChange={resetPage(setSearch)}
        placeholder="Buscar por nombre, ciudad o quién lo publicó"
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <AdminFilterChips
            label="Publicado por"
            options={CREATOR_FILTER_OPTIONS}
            value={creator}
            onChange={resetPage(setCreator)}
          />
          <AdminFilterChips
            label="Facebook"
            options={FACEBOOK_FILTER_OPTIONS}
            value={facebook}
            onChange={resetPage(setFacebook)}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={status}
            onChange={(e) => resetPage(setStatus)(e.target.value)}
            aria-label="Estatus actual"
            title="Según el registro más reciente de su bitácora"
            className={selectClass}
          >
            <option value="">Todos los estatus</option>
            {ANIMAL_STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={animalTypeId}
            onChange={(e) => resetPage(setAnimalTypeId)(e.target.value)}
            aria-label="Tipo de animal"
            className={selectClass}
          >
            <option value="">Todos los tipos</option>
            {(typesData?.animalTypes ?? []).map((type) => (
              <option key={type.id} value={type.id}>
                {ANIMAL_TYPE_LABELS[type.name] ?? type.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={6} />
      ) : rows.length === 0 ? (
        <AdminEmptyState title="Sin animales" description="Ningún animal coincide con los filtros." />
      ) : (
        <ul className={LIST_CLASS}>
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-3 p-4 transition-colors hover:bg-dash-hover sm:flex-row sm:items-center sm:px-5"
            >
              <button
                type="button"
                onClick={() => setSelected(row.id)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-[14px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]"
              >
                {row.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row.coverUrl} alt="" className={cn(THUMB_CLASS, "size-14")} loading="lazy" />
                ) : (
                  <span className={cn(THUMB_EMPTY_CLASS, "size-14", TONE_TILE_CLASS.amber)}>
                    <HugeiconsIcon icon={Bone01Icon} size={22} />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className={cn(NAME_CLASS, "truncate text-[15px]")}>{row.name}</span>
                    {row.status ? (
                      <AdminStatusBadge
                        label={ANIMAL_STATUS_LABELS[row.status] ?? row.status}
                        className={ANIMAL_STATUS_CLASS[row.status] ?? ANIMAL_STATUS_DEFAULT_CLASS}
                      />
                    ) : null}
                    {row.facebookPublishedAt ? (
                      <AdminStatusBadge label="En Facebook" className={TONE_TILE_CLASS.blue} />
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-dash-soft">
                    {[row.animalType, row.breed, [row.city, row.state].filter(Boolean).join(", ")]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <span className={cn(MONO_META_CLASS, "mt-0.5 block truncate")}>
                    {row.creator ? formatPersonName(row.creator.name, row.creator.lastName) : "Sin dueño"}
                    {row.creatorIsAdmin ? " (admin)" : ""} · {formatDateShort(row.createdAt, false)}
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-4 pl-[70px] sm:pl-0">
                <span className={STAT_INLINE_CLASS} title="Vistas (7 días)">
                  <HugeiconsIcon icon={EyeIcon} size={14} /> {row.views}
                  <span className="text-dash-faint">({row.views7d})</span>
                </span>
                <span className={STAT_INLINE_CLASS} title="Favoritos">
                  <HugeiconsIcon icon={FavouriteIcon} size={14} /> {row.favorites}
                </span>
                <span className={STAT_INLINE_CLASS} title="Comentarios">
                  <HugeiconsIcon icon={Comment01Icon} size={14} /> {row.comments}
                </span>
              </div>

              <div className="flex items-center gap-2 pl-[70px] sm:pl-0">
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => void publishToFacebook(row)}
                  disabled={publishingId === row.id}
                  aria-label={row.facebookPublishedAt ? "Volver a publicar en Facebook" : "Publicar en Facebook"}
                  title={row.facebookPublishedAt ? "Volver a publicar en Facebook" : "Publicar en Facebook"}
                >
                  <HugeiconsIcon icon={Facebook01Icon} size={18} />
                </button>
                {row.slug ? (
                  <>
                    <a
                      className={iconButton}
                      href={petAnimalEditUrl(row.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Editar en Kadesh Pet"
                      title="Editar en Kadesh Pet"
                    >
                      <HugeiconsIcon icon={Edit02Icon} size={18} />
                    </a>
                    <a
                      className={iconButton}
                      href={petAnimalUrl(row.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Ver ficha pública"
                      title="Ver ficha pública"
                    >
                      <HugeiconsIcon icon={LinkSquare02Icon} size={18} />
                    </a>
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminPagination
        totalCount={total}
        pageSize={ADMIN_ANIMALS_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
      {confirmDialog}
    </>
  );
}
