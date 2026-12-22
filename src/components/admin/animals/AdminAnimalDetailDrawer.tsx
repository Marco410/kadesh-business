"use client";

import { useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bone01Icon,
  ChartHistogramIcon,
  Comment01Icon,
  EyeIcon,
  Facebook01Icon,
  FavouriteIcon,
  Route01Icon,
  UserCheck01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import {
  AdminDefinitionList,
  AdminDrawer,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  AdminStatusBadge,
  adminButtonClass,
  formatPersonName,
} from "../ui";
import { INK_LINK_CLASS, MONO_META_CLASS, THUMB_CLASS, animalStatusTone } from "../pet/petStyles";
import {
  ADMIN_ANIMAL_CHANNEL_POST_QUERY,
  ADMIN_ANIMAL_DETAIL_QUERY,
  type AdminAnimalChannelPostResponse,
  ADMIN_PURGE_ANIMAL_VIEWS_MUTATION,
  DELETE_ANIMAL_COMMENT_MUTATION,
  DELETE_ANIMAL_FAVORITE_MUTATION,
  type AdminActionResult,
  type AdminAnimalDetailResponse,
  type AdminAnimalRow,
  type AdminPersonRef,
} from "./queries";
import {
  ANIMAL_STATUS_CLASS,
  ANIMAL_STATUS_DEFAULT_CLASS,
  ANIMAL_STATUS_LABELS,
  REPORTED_BY_LABELS,
  SEX_LABELS,
  PET_WHATSAPP_CHANNEL_URL,
  facebookPostUrl,
  petAnimalEditUrl,
  petAnimalStoryUrl,
  petAnimalUrl,
} from "./constants";
import { adminErrorText } from "../errors";
import { useConfirm } from "kadesh/components/shared";

const actionLink = adminButtonClass({ variant: "outline", size: "sm" });
const dangerText =
  "cursor-pointer rounded-sm text-xs font-semibold text-tint-red-fg underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]";

function personLabel(person: AdminPersonRef | null): string {
  if (!person) return "Sin sesión";
  return formatPersonName(person.name, person.lastName) || person.email || "Sin nombre";
}

/**
 * Detalle de un animal en Operaciones: fotos, datos, etapas, estadísticas (vistas por día),
 * comentarios y favoritos con acciones de admin (borrar), y publicar en Facebook.
 */
export default function AdminAnimalDetailDrawer({
  animalId,
  onClose,
  onPublish,
  publishing,
  onChanged,
}: {
  animalId: string | null;
  onClose: () => void;
  onPublish: (row: AdminAnimalRow) => Promise<void>;
  publishing: boolean;
  onChanged: () => void;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const { data, loading, error, refetch } = useQuery<AdminAnimalDetailResponse>(ADMIN_ANIMAL_DETAIL_QUERY, {
    variables: { id: animalId ?? "" },
    skip: !animalId,
    fetchPolicy: "cache-and-network",
  });
  const [deleteComment] = useMutation(DELETE_ANIMAL_COMMENT_MUTATION);
  const [deleteFavorite] = useMutation(DELETE_ANIMAL_FAVORITE_MUTATION);
  const [purgeViews] = useMutation<{ adminPurgeAnimalViews: AdminActionResult }>(ADMIN_PURGE_ANIMAL_VIEWS_MUTATION);
  const [busy, setBusy] = useState<string | null>(null);
  const [loadChannelPost, { loading: loadingChannelPost }] = useLazyQuery<AdminAnimalChannelPostResponse>(
    ADMIN_ANIMAL_CHANNEL_POST_QUERY,
    { fetchPolicy: "network-only" },
  );

  /** «Copiar para el canal»: pide el texto (con la ciudad arriba y el enlace corto) y lo copia. */
  const copyForChannel = async () => {
    if (!animalId) return;
    try {
      const { data: result, error: queryError } = await loadChannelPost({ variables: { id: animalId } });
      const text = result?.adminAnimalChannelPost?.text;
      if (queryError || !text) throw queryError ?? new Error("No encontramos ese animal.");
      await navigator.clipboard.writeText(text);
      sileo.success({
        title: "Copiado para el canal",
        description: "Pégalo en el canal de Kadesh Pet y adjunta la imagen para el canal.",
      });
    } catch (err) {
      sileo.error({ title: "No se pudo copiar", description: adminErrorText(err, "Intenta de nuevo.") });
    }
  };

  const detail = data?.adminAnimalDetail ?? null;
  const animal = detail?.animal ?? null;

  const run = async (key: string, confirmText: string, action: () => Promise<unknown>, done: string) => {
    const title = key.startsWith("purge") ? "Borrar vistas" : key.startsWith("comment") ? "Borrar comentario" : "Quitar favorito";
    if (!(await confirm({ title, message: confirmText, confirmText: key.startsWith("favorite") ? "Quitar" : "Borrar" }))) return;
    setBusy(key);
    try {
      await action();
      sileo.success({ title: done });
      await refetch();
      onChanged();
    } catch (err) {
      sileo.error({ title: "No se pudo", description: adminErrorText(err, "Intenta de nuevo.") });
    } finally {
      setBusy(null);
    }
  };

  const purge = (onlyAnonymous: boolean) =>
    run(
      onlyAnonymous ? "purge-anon" : "purge-all",
      onlyAnonymous ? "¿Borrar las vistas sin sesión de este animal?" : "¿Borrar TODAS las vistas de este animal?",
      async () => {
        const { data: result } = await purgeViews({ variables: { animalId, onlyAnonymous } });
        if (!result?.adminPurgeAnimalViews.success) throw new Error(result?.adminPurgeAnimalViews.message);
      },
      "Vistas borradas",
    );

  const maxDaily = Math.max(1, ...(detail?.viewStats.daily ?? []).map((d) => d.count));

  return (
    <>
    <AdminDrawer
      open={Boolean(animalId)}
      onClose={onClose}
      ariaLabel="Detalle del animal"
      title={animal?.name ?? "Animal"}
      subtitle={animal ? [animal.animalType, animal.breed].filter(Boolean).join(" · ") : undefined}
    >
      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : !detail || !animal ? (
        loading ? <AdminLoadingRows rows={5} /> : <AdminErrorState message="No encontramos ese animal." />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void onPublish(animal).then(() => refetch())}
              disabled={publishing}
              className={adminButtonClass({ variant: "dark", size: "sm" })}
            >
              <HugeiconsIcon icon={Facebook01Icon} size={16} />
              {animal.facebookPublishedAt ? "Volver a publicar en Facebook" : "Publicar en Facebook"}
            </button>
            {/* Canal de WhatsApp: la API no publica en Canales; se copia y se pega a mano. */}
            <button
              type="button"
              onClick={() => void copyForChannel()}
              disabled={loadingChannelPost}
              className={actionLink}
            >
              <HugeiconsIcon icon={WhatsappIcon} size={16} />
              {loadingChannelPost ? "Copiando…" : "Copiar para el canal"}
            </button>
            {animal.slug ? (
              <a className={actionLink} href={petAnimalStoryUrl(animal.slug)} target="_blank" rel="noopener noreferrer">
                Imagen para el canal
              </a>
            ) : null}
            <a className={actionLink} href={PET_WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
              Abrir canal
            </a>
            {animal.slug ? (
              <>
                <a className={actionLink} href={petAnimalEditUrl(animal.slug)} target="_blank" rel="noopener noreferrer">
                  Editar en Kadesh Pet
                </a>
                <a className={actionLink} href={petAnimalUrl(animal.slug)} target="_blank" rel="noopener noreferrer">
                  Ver ficha pública
                </a>
              </>
            ) : null}
          </div>

          {detail.photos.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {detail.photos.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url} src={url} alt="" className={cn(THUMB_CLASS, "size-32")} loading="lazy" />
              ))}
            </div>
          ) : null}

          <AdminStatStrip columns="grid-cols-2 sm:grid-cols-4" inset>
            <AdminStatTile
              bare
              icon={EyeIcon}
              iconTone="blue"
              label="Vistas"
              value={detail.viewStats.total}
              hint={`${detail.viewStats.last7d} en 7 días`}
            />
            <AdminStatTile
              bare
              icon={UserCheck01Icon}
              iconTone="violet"
              label="Con sesión"
              value={detail.viewStats.signedIn}
              hint={`${detail.viewStats.anonymous} sin sesión`}
            />
            <AdminStatTile bare icon={FavouriteIcon} iconTone="amber" label="Favoritos" value={animal.favorites} />
            <AdminStatTile bare icon={Comment01Icon} iconTone="teal" label="Comentarios" value={animal.comments} />
          </AdminStatStrip>

          <AdminSectionCard
            icon={ChartHistogramIcon}
            tone="blue"
            title="Vistas por día"
            description="Últimos 30 días, hora de CDMX."
            action={
              <div className="flex gap-3">
                <button type="button" className={dangerText} disabled={busy !== null} onClick={() => void purge(true)}>
                  Borrar sin sesión
                </button>
                <button type="button" className={dangerText} disabled={busy !== null} onClick={() => void purge(false)}>
                  Borrar todas
                </button>
              </div>
            }
          >
            <div className="flex h-24 items-end gap-[3px]" role="img" aria-label="Vistas por día en los últimos 30 días">
              {detail.viewStats.daily.map((day) => (
                <span
                  key={day.day}
                  title={`${day.day}: ${day.count}`}
                  className={cn("flex-1 rounded-t-[3px]", TONE_FILL_CLASS.blue)}
                  style={{ height: `${Math.max(4, (day.count / maxDaily) * 100)}%`, opacity: day.count ? 1 : 0.25 }}
                />
              ))}
            </div>
            {detail.viewStats.recentViewers.length > 0 ? (
              <p className="mt-3 text-xs text-dash-muted">
                Lo vieron hace poco: {detail.viewStats.recentViewers.map(personLabel).join(", ")}
              </p>
            ) : null}
          </AdminSectionCard>

          <AdminSectionCard icon={Bone01Icon} tone="amber" title="Datos">
            <AdminDefinitionList
              columns={2}
              items={[
                {
                  label: "Etapa",
                  value: animal.status ? (
                    <AdminStatusBadge
                      label={ANIMAL_STATUS_LABELS[animal.status] ?? animal.status}
                      className={ANIMAL_STATUS_CLASS[animal.status] ?? ANIMAL_STATUS_DEFAULT_CLASS}
                    />
                  ) : (
                    "—"
                  ),
                },
                { label: "Publicado por", value: `${personLabel(animal.creator)}${animal.creatorIsAdmin ? " (admin)" : ""}` },
                { label: "Reporta", value: REPORTED_BY_LABELS[animal.reportedBy ?? ""] ?? "—" },
                { label: "Sexo", value: SEX_LABELS[animal.sex ?? ""] ?? "—" },
                { label: "Edad", value: detail.age || "—" },
                { label: "Color / tamaño", value: [detail.color, detail.size].filter(Boolean).join(" · ") || "—" },
                { label: "Teléfono", value: [detail.contactNumber, detail.contactNumber2].filter(Boolean).join(" · ") || "—" },
                { label: "Ubicación", value: [animal.city, animal.state].filter(Boolean).join(", ") || "—" },
                { label: "Creado", value: formatDateShort(animal.createdAt) },
                {
                  label: "Facebook",
                  value: animal.facebookPublishedAt ? (
                    <span>
                      {formatDateShort(animal.facebookPublishedAt)}
                      {detail.facebookPublishedBy ? ` · ${personLabel(detail.facebookPublishedBy)}` : ""}
                      {animal.facebookPostId ? (
                        <>
                          {" · "}
                          <a
                            href={facebookPostUrl(animal.facebookPostId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={INK_LINK_CLASS}
                          >
                            ver post
                          </a>
                        </>
                      ) : null}
                    </span>
                  ) : (
                    "Sin publicar"
                  ),
                },
              ]}
            />
            {detail.physicalDescription ? (
              <p className="mt-3 whitespace-pre-line text-sm text-dash-soft">
                {detail.physicalDescription}
              </p>
            ) : null}
            {detail.sourceUrl ? (
              <a
                href={detail.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(INK_LINK_CLASS, "mt-2 inline-block text-xs")}
              >
                Publicación original
              </a>
            ) : null}
          </AdminSectionCard>

          <AdminSectionCard icon={Route01Icon} tone="gray" title="Etapas" description="La más reciente arriba.">
            {detail.logs.length === 0 ? (
              <p className="text-sm text-dash-muted">Sin etapas.</p>
            ) : (
              <ol className="flex flex-col divide-y divide-dash-line">
                {detail.logs.map((log) => (
                  <li key={log.id} className="flex gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                    <span
                      aria-hidden
                      className={cn("mt-1.5 size-2 shrink-0 rounded-full", TONE_FILL_CLASS[animalStatusTone(log.status)])}
                    />
                    <span className="min-w-0">
                      <span className="font-semibold text-dash-ink">
                        {ANIMAL_STATUS_LABELS[log.status ?? ""] ?? log.status ?? "—"}
                      </span>
                      <span className={MONO_META_CLASS}> · {formatDateShort(log.createdAt)}</span>
                      <span className="block text-xs text-dash-muted">
                        {[log.address, log.city, log.state].filter(Boolean).join(", ")}
                      </span>
                      {log.notes ? <span className="block text-xs text-dash-muted">{log.notes}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </AdminSectionCard>

          <AdminSectionCard icon={Comment01Icon} tone="teal" title={`Comentarios (${detail.comments.length})`}>
            {detail.comments.length === 0 ? (
              <p className="text-sm text-dash-muted">Sin comentarios.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-dash-line">
                {detail.comments.map((comment) => (
                  <li key={comment.id} className="flex items-start justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                    <span className="min-w-0">
                      <span className="font-semibold text-dash-ink">{personLabel(comment.user)}</span>
                      <span className={MONO_META_CLASS}> · {formatDateShort(comment.createdAt)}</span>
                      <span className="block whitespace-pre-line text-dash-soft [overflow-wrap:anywhere]">
                        {comment.comment}
                      </span>
                    </span>
                    <button
                      type="button"
                      className={dangerText}
                      disabled={busy !== null}
                      onClick={() =>
                        void run(
                          `comment-${comment.id}`,
                          "¿Borrar este comentario?",
                          () => deleteComment({ variables: { id: comment.id } }),
                          "Comentario borrado",
                        )
                      }
                    >
                      Borrar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </AdminSectionCard>

          <AdminSectionCard icon={FavouriteIcon} tone="amber" title={`Favoritos (${detail.favoritesList.length})`}>
            {detail.favoritesList.length === 0 ? (
              <p className="text-sm text-dash-muted">Nadie lo ha guardado.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-dash-line">
                {detail.favoritesList.map((favorite) => (
                  <li key={favorite.id} className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                    <span>
                      <span className="text-dash-ink">{personLabel(favorite.user)}</span>
                      <span className={MONO_META_CLASS}> · {formatDateShort(favorite.createdAt)}</span>
                    </span>
                    <button
                      type="button"
                      className={dangerText}
                      disabled={busy !== null}
                      onClick={() =>
                        void run(
                          `favorite-${favorite.id}`,
                          "¿Quitar este favorito?",
                          () => deleteFavorite({ variables: { id: favorite.id } }),
                          "Favorito quitado",
                        )
                      }
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </AdminSectionCard>
        </div>
      )}
    </AdminDrawer>
      {confirmDialog}
    </>
  );
}
