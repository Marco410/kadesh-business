"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { Tag01Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { adminErrorText } from "./errors";
import {
  ADMIN_BLOG_LIST_TAKE,
  ADMIN_BLOG_TAGS_QUERY,
  CREATE_ADMIN_TAG_MUTATION,
  type AdminBlogTagsResponse,
} from "./blog-queries";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  adminInputClass,
  surfaceClass,
} from "./ui";

export default function AdminBlogTagsPanel() {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const { data, loading, error, refetch } = useQuery<AdminBlogTagsResponse>(
    ADMIN_BLOG_TAGS_QUERY,
    {
      variables: { take: ADMIN_BLOG_LIST_TAKE },
      fetchPolicy: "network-only",
    },
  );
  const [createTag] = useMutation(CREATE_ADMIN_TAG_MUTATION);
  const tags = data?.tags ?? [];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      sileo.warning({ title: "Escribe el nombre de la etiqueta." });
      return;
    }
    if (
      tags.some((tag) => tag.name?.trim().toLowerCase() === trimmed.toLowerCase())
    ) {
      sileo.warning({ title: "Esa etiqueta ya existe." });
      return;
    }

    setSaving(true);
    try {
      await createTag({ variables: { data: { name: trimmed } } });
      sileo.success({ title: "Etiqueta agregada" });
      setName("");
      await refetch();
    } catch (err) {
      sileo.error({
        title: "No se pudo agregar la etiqueta",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        onSubmit={handleSubmit}
        className={cn(surfaceClass, "flex flex-col gap-4 p-5 sm:p-6")}
      >
        <div>
          <h2 className="flex items-center gap-2 font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
            <ToneIcon icon={Tag01Icon} tone="orange" size="card" />
            Nueva etiqueta
          </h2>
          <p className="mt-1.5 text-sm text-dash-muted">
            Sirven para los dos blogs. Un artículo puede llevar varias.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="block flex-1">
            <span className="sr-only">Nombre de la etiqueta</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={adminInputClass}
              placeholder="WhatsApp, primer contacto, veterinarias..."
            />
          </label>
          {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
          <AdminButton type="submit" variant="dark" disabled={saving} className="shrink-0">
            {saving ? "Guardando..." : "Agregar etiqueta"}
          </AdminButton>
        </div>
      </form>

      {error ? (
        <AdminErrorState message="No se pudieron cargar las etiquetas." />
      ) : loading && tags.length === 0 ? (
        <AdminLoadingRows rows={4} />
      ) : tags.length === 0 ? (
        <AdminEmptyState
          title="Todavía no hay etiquetas"
          description="Agrega la primera para poder marcar artículos."
        />
      ) : (
        <div className={cn(surfaceClass, "overflow-hidden")}>
        <ul className="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {tags.map((tag) => (
            <li
              key={tag.id}
              className="flex min-h-14 items-center justify-between gap-3 border-b border-r border-dash-line px-4 py-3"
            >
              <p className="flex min-w-0 items-center gap-2 truncate font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                <span className="font-k-mono text-dash-faint" aria-hidden>
                  #
                </span>
                <span className="truncate">{tag.name}</span>
              </p>
              <p
                className={cn(
                  "shrink-0 font-k-mono text-[0.72rem]",
                  (tag.postsCount ?? 0) > 0 ? "text-dash-muted" : "text-dash-faint",
                )}
              >
                {tag.postsCount ?? 0} artículos
              </p>
            </li>
          ))}
        </ul>
        </div>
      )}
    </div>
  );
}
