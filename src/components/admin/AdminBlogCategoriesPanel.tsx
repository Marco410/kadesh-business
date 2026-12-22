"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import { FolderAddIcon, Image01Icon, PencilEdit02Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { getCategoryLabel } from "kadesh/components/blog/constants";
import { imageFileError } from "./blog-image";
import { adminErrorText } from "./errors";
import {
  ADMIN_BLOG_CATEGORIES_QUERY,
  ADMIN_BLOG_LIST_TAKE,
  CREATE_ADMIN_CATEGORY_MUTATION,
  UPDATE_ADMIN_CATEGORY_MUTATION,
  type AdminBlogCategoriesResponse,
  type AdminBlogCategoryRow,
} from "./blog-queries";
import {
  POST_PRODUCT,
  POST_PRODUCT_BADGE,
  POST_PRODUCT_LABELS,
} from "./constants";
import BlogProductPicker from "./BlogProductPicker";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminStatusBadge,
  adminButtonClass,
  adminInputClass,
  adminLabelClass,
  surfaceClass,
} from "./ui";

export default function AdminBlogCategoriesPanel() {
  const [editing, setEditing] = useState<AdminBlogCategoryRow | null>(null);
  const [name, setName] = useState("");
  const [product, setProduct] = useState<string>(POST_PRODUCT.SAAS);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const { data, loading, error, refetch } = useQuery<AdminBlogCategoriesResponse>(
    ADMIN_BLOG_CATEGORIES_QUERY,
    {
      variables: { take: ADMIN_BLOG_LIST_TAKE },
      fetchPolicy: "network-only",
    },
  );

  const [createCategory] = useMutation(CREATE_ADMIN_CATEGORY_MUTATION);
  const [updateCategory] = useMutation(UPDATE_ADMIN_CATEGORY_MUTATION);

  const categories = data?.categories ?? [];
  const nameLocked = Boolean(editing && (editing.postsCount ?? 0) > 0);

  function resetForm() {
    setEditing(null);
    setName("");
    setProduct(POST_PRODUCT.SAAS);
    setImageFile(null);
  }

  function startEdit(category: AdminBlogCategoryRow) {
    setEditing(category);
    setName(category.name ?? "");
    setProduct(category.product ?? POST_PRODUCT.SAAS);
    setImageFile(null);
  }

  function onImageChange(file: File | undefined) {
    if (!file) return;
    const message = imageFileError(file);
    if (message) {
      sileo.warning({ title: message });
      return;
    }
    setImageFile(file);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      sileo.warning({ title: "Escribe el nombre de la categoría." });
      return;
    }

    const payload: Record<string, unknown> = { product };
    if (!editing || (!nameLocked && trimmed !== (editing.name ?? ""))) {
      payload.name = trimmed;
    }
    if (imageFile) payload.image = { upload: imageFile };

    setSaving(true);
    try {
      if (editing) {
        await updateCategory({
          variables: { id: editing.id, data: payload },
        });
        sileo.success({ title: "Categoría actualizada" });
      } else {
        await createCategory({ variables: { data: payload } });
        sileo.success({ title: "Categoría agregada" });
      }
      resetForm();
      await refetch();
    } catch (err) {
      sileo.error({
        title: editing
          ? "No se pudo guardar la categoría"
          : "No se pudo agregar la categoría",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
      <form
        onSubmit={handleSubmit}
        className={cn(
          surfaceClass,
          "flex flex-col gap-4 p-5 sm:p-6 lg:sticky lg:top-24",
          editing ? "border-dash-ink" : null,
        )}
      >
        <div>
          <h2 className="flex items-center gap-2 font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
            <ToneIcon icon={editing ? PencilEdit02Icon : FolderAddIcon} tone="orange" size="card" />
            {editing ? "Editar categoría" : "Nueva categoría"}
          </h2>
          <p className="mt-1.5 text-sm text-dash-muted">
            El nombre es el que ve la gente. La dirección se arma sola. Si ya
            tiene artículos, el nombre se queda para no cambiar esa dirección.
          </p>
        </div>

        <label className="block">
          <span className={adminLabelClass}>Nombre</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={nameLocked || saving}
            className={adminInputClass}
            placeholder="Prospección B2B"
          />
        </label>

        <fieldset>
          <legend className={adminLabelClass}>Blog</legend>
          <BlogProductPicker value={product} onChange={setProduct} />
        </fieldset>

        <div>
          <span className={adminLabelClass}>Imagen</span>
          {editing?.image?.url && !imageFile ? (
            <img
              src={editing.image.url}
              alt=""
              className="mb-3 h-24 w-24 rounded-[14px] border border-dash-line object-cover"
            />
          ) : null}
          <label
            className={adminButtonClass({
              variant: "outline",
              size: "sm",
              className:
                "max-w-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#a8561f] dark:focus-within:outline-[#ffa366]",
            })}
          >
            <HugeiconsIcon icon={Upload04Icon} size={16} className="shrink-0" />
            <span className="truncate">{imageFile ? imageFile.name : "Elegir imagen"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => onImageChange(event.target.files?.[0])}
            />
          </label>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {editing ? (
            <AdminButton variant="ghost" onClick={resetForm} disabled={saving}>
              Cancelar
            </AdminButton>
          ) : null}
          {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
          <AdminButton type="submit" variant="dark" disabled={saving}>
            {saving
              ? "Guardando..."
              : editing
                ? "Guardar categoría"
                : "Agregar categoría"}
          </AdminButton>
        </div>
      </form>

      {error ? (
        <AdminErrorState message="No se pudieron cargar las categorías." />
      ) : loading && categories.length === 0 ? (
        <AdminLoadingRows rows={4} />
      ) : categories.length === 0 ? (
        <AdminEmptyState
          title="Todavía no hay categorías"
          description="Agrega la primera para poder asignarla a un artículo."
        />
      ) : (
        <ul className={cn(surfaceClass, "min-w-0 divide-y divide-dash-line overflow-hidden")}>
          {categories.map((category) => {
            const isEditing = editing?.id === category.id;
            return (
              <li
                key={category.id}
                className={cn(
                  "flex items-center gap-3 px-4 py-3",
                  isEditing ? "bg-dash-surface-2 shadow-[inset_3px_0_0_var(--dash-ink)]" : null,
                )}
              >
                {category.image?.url ? (
                  <img
                    src={category.image.url}
                    alt=""
                    className="size-11 shrink-0 rounded-[12px] border border-dash-line object-cover"
                  />
                ) : (
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] border border-dash-line bg-dash-surface-2 text-dash-faint">
                    <HugeiconsIcon icon={Image01Icon} size={16} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                    {getCategoryLabel(category.name)}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <AdminStatusBadge
                      label={
                        POST_PRODUCT_LABELS[category.product ?? ""] ??
                        category.product ??
                        "—"
                      }
                      className={
                        POST_PRODUCT_BADGE[category.product ?? ""] ??
                        POST_PRODUCT_BADGE.all
                      }
                    />
                    <span className="font-k-mono text-[0.72rem] text-dash-muted">
                      {category.postsCount ?? 0} artículos
                    </span>
                  </div>
                </div>
                <AdminButton variant="outline" size="sm" onClick={() => startEdit(category)} className="shrink-0">
                  Editar
                </AdminButton>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
