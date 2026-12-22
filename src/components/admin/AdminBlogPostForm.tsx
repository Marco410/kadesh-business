"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import { DASH_EASE, ToneIcon } from "kadesh/components/app-shell";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Image01Icon, NoteEditIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { sileo } from "sileo";
import { getCategoryLabel } from "kadesh/components/blog/constants";
import { useObjectUrl } from "kadesh/utils/useObjectUrl";
import { useUser } from "kadesh/utils/UserContext";
import { imageFileError } from "./blog-image";
import { emptyBlogDocument, normalizeBlogDocument, type BlogDocument } from "./blog-document";
import AdminBlogEditor from "./AdminBlogEditor";
import { adminErrorText } from "./errors";
import {
  ADMIN_BLOG_CATEGORIES_QUERY,
  ADMIN_BLOG_LIST_TAKE,
  ADMIN_BLOG_POST_QUERY,
  ADMIN_BLOG_TAGS_QUERY,
  CREATE_ADMIN_POST_MUTATION,
  UPDATE_ADMIN_POST_MUTATION,
  type AdminBlogCategoriesResponse,
  type AdminBlogPostAuthor,
  type AdminBlogPostResponse,
  type AdminBlogTagsResponse,
} from "./blog-queries";
import { POST_PRODUCT, POST_PRODUCT_LABELS } from "./constants";
import BlogProductPicker from "./BlogProductPicker";
import {
  AdminAvatar,
  AdminButton,
  AdminErrorState,
  adminButtonClass,
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
  adminTextareaClass,
} from "./ui";
import {
  MODAL_CLOSE_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_CLASS,
  UPLOAD_ZONE_CLASS,
  optionClass,
  togglePillClass,
} from "./contentStyles";

function toDatetimeLocal(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function authorName(author: AdminBlogPostAuthor | null) {
  if (!author) return "";
  return [author.name, author.lastName].filter(Boolean).join(" ").trim();
}

export default function AdminBlogPostForm({
  postId,
  onClose,
  onSaved,
}: {
  /** `"new"` abre el alta. Un id abre la edición. `null` cierra. */
  postId: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isOpen = Boolean(postId);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && postId ? (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.3, ease: DASH_EASE }}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={postId === "new" ? "Nuevo artículo" : "Editar artículo"}
              className={cn(MODAL_PANEL_CLASS, "max-w-3xl lg:max-w-5xl")}
              onClick={(event) => event.stopPropagation()}
            >
              <PostFormBody
                key={postId}
                postId={postId}
                onClose={onClose}
                onSaved={onSaved}
              />
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function PostFormBody({
  postId,
  onClose,
  onSaved,
}: {
  postId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = postId === "new";
  const { user } = useUser();
  const [saving, setSaving] = useState(false);

  const { data, loading, error } = useQuery<AdminBlogPostResponse>(
    ADMIN_BLOG_POST_QUERY,
    { variables: { id: postId }, skip: isNew, fetchPolicy: "network-only" },
  );

  const post = data?.post ?? null;
  const ready = isNew || Boolean(post);

  const me: AdminBlogPostAuthor | null = user
    ? {
        id: user.id,
        name: user.name ?? null,
        lastName: user.lastName ?? null,
        profileImage: user.profileImage ?? null,
      }
    : null;

  return (
    <>
      <div className={MODAL_HEADER_CLASS}>
        <div className="flex min-w-0 items-start gap-3">
          <ToneIcon icon={NoteEditIcon} tone="orange" />
          <div className="min-w-0">
            <h3 className={MODAL_TITLE_CLASS}>
              {isNew ? "Nuevo artículo" : "Editar artículo"}
            </h3>
            <p className="mt-1 text-sm text-dash-muted">
              Elige si sale en Pet, en SaaS o en los dos blogs.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className={MODAL_CLOSE_CLASS}
          aria-label="Cerrar"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={20} />
        </button>
      </div>

      {error ? (
        <div className="p-5 sm:p-6">
          <AdminErrorState message="No se pudo cargar el artículo." />
        </div>
      ) : !ready || loading ? (
        <div className="space-y-3 p-5 sm:p-6" aria-hidden>
          <div className="dash-shimmer h-11 rounded-[14px]" />
          <div className="dash-shimmer h-40 rounded-[14px]" />
          <div className="dash-shimmer h-40 rounded-[14px]" />
        </div>
      ) : (
        <PostFormFields
          postId={isNew ? null : postId}
          me={me}
          savedAuthor={post?.author ?? null}
          initialTitle={post?.title ?? ""}
          initialExcerpt={post?.excerpt ?? ""}
          initialProduct={post?.product ?? POST_PRODUCT.SAAS}
          initialPublished={Boolean(post?.published)}
          initialPublishedAt={toDatetimeLocal(post?.publishedAt)}
          initialDocument={normalizeBlogDocument(post?.content?.document)}
          initialCategoryId={post?.category?.id ?? ""}
          initialTagIds={(post?.tags ?? []).map((tag) => tag.id)}
          initialImageUrl={post?.image?.url ?? null}
          saving={saving}
          setSaving={setSaving}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </>
  );
}

function PostFormFields({
  postId,
  me,
  savedAuthor,
  initialTitle,
  initialExcerpt,
  initialProduct,
  initialPublished,
  initialPublishedAt,
  initialDocument,
  initialCategoryId,
  initialTagIds,
  initialImageUrl,
  saving,
  setSaving,
  onClose,
  onSaved,
}: {
  postId: string | null;
  /** Quien está editando. Es el autor por defecto de un artículo nuevo. */
  me: AdminBlogPostAuthor | null;
  /** Autor guardado. `null` en los nuevos y en los que llegan de ClickUp. */
  savedAuthor: AdminBlogPostAuthor | null;
  initialTitle: string;
  initialExcerpt: string;
  initialProduct: string;
  initialPublished: boolean;
  initialPublishedAt: string;
  initialDocument: BlogDocument;
  initialCategoryId: string;
  initialTagIds: string[];
  initialImageUrl: string | null;
  saving: boolean;
  setSaving: (value: boolean) => void;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [excerpt, setExcerpt] = useState(initialExcerpt);
  const [product, setProduct] = useState(initialProduct);
  const [published, setPublished] = useState(initialPublished);
  const [publishedAt, setPublishedAt] = useState(initialPublishedAt);
  const [body, setBody] = useState<BlogDocument>(initialDocument);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [tagIds, setTagIds] = useState<string[]>(initialTagIds);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const previewUrl = useObjectUrl(imageFile);
  // Solo guarda lo que se eligió a mano: así un artículo nuevo toma a `me`
  // aunque la sesión termine de cargar después de abrir el formulario.
  const [chosenAuthor, setChosenAuthor] = useState<AdminBlogPostAuthor | null>(
    null,
  );
  const author = chosenAuthor ?? (postId ? savedAuthor : me);
  const authorIsMe = Boolean(me && author?.id === me.id);
  const authorPending = Boolean(author && author.id !== savedAuthor?.id);

  const { data: categoriesData } = useQuery<AdminBlogCategoriesResponse>(
    ADMIN_BLOG_CATEGORIES_QUERY,
    {
      variables: { take: ADMIN_BLOG_LIST_TAKE },
      fetchPolicy: "network-only",
    },
  );
  const { data: tagsData } = useQuery<AdminBlogTagsResponse>(
    ADMIN_BLOG_TAGS_QUERY,
    {
      variables: { take: ADMIN_BLOG_LIST_TAKE },
      fetchPolicy: "network-only",
    },
  );

  const [createPost] = useMutation(CREATE_ADMIN_POST_MUTATION);
  const [updatePost] = useMutation(UPDATE_ADMIN_POST_MUTATION);

  const categories = useMemo(() => {
    const rows = categoriesData?.categories ?? [];
    if (product === POST_PRODUCT.ALL) return rows;
    return rows.filter(
      (category) =>
        category.product === product || category.product === POST_PRODUCT.ALL,
    );
  }, [categoriesData, product]);

  const cover = previewUrl ?? initialImageUrl;

  function toggleTag(id: string) {
    setTagIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function onProductChange(next: string) {
    setProduct(next);
    if (!categoriesData) return;
    const stillValid = categoriesData.categories.some(
      (category) =>
        category.id === categoryId &&
        (next === POST_PRODUCT.ALL ||
          category.product === next ||
          category.product === POST_PRODUCT.ALL),
    );
    if (!stillValid) setCategoryId("");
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
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      sileo.warning({ title: "El título es obligatorio." });
      return;
    }

    const payload: Record<string, unknown> = {
      title: trimmedTitle,
      product,
      excerpt: excerpt.trim(),
      published,
      category: categoryId
        ? { connect: { id: categoryId } }
        : postId
          ? { disconnect: true }
          : undefined,
    };

    payload.content = body;

    if (publishedAt !== initialPublishedAt) {
      payload.publishedAt = publishedAt
        ? new Date(publishedAt).toISOString()
        : null;
    }

    if (postId) {
      payload.tags = { set: tagIds.map((id) => ({ id })) };
    } else if (tagIds.length > 0) {
      payload.tags = { connect: tagIds.map((id) => ({ id })) };
    }

    if (imageFile) payload.image = { upload: imageFile };
    if (author && authorPending) payload.author = { connect: { id: author.id } };

    if (!payload.category) delete payload.category;

    setSaving(true);
    try {
      if (postId) {
        await updatePost({ variables: { id: postId, data: payload } });
      } else {
        await createPost({ variables: { data: payload } });
      }
      sileo.success({
        title: published ? "Artículo publicado" : "Artículo guardado",
      });
      onSaved();
      onClose();
    } catch (err) {
      sileo.error({
        title: "No se pudo guardar el artículo",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-5 px-5 py-5 sm:px-6">
          <label className="block">
            <span className={adminLabelClass}>Título</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={cn(adminInputClass, "font-k-display font-semibold tracking-[-0.01em]")}
              placeholder="Cómo conseguir clientes en tu zona"
              required
            />
          </label>

          <label className="block">
            <span className={adminLabelClass}>Extracto</span>
            <textarea
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              rows={3}
              className={adminTextareaClass}
              placeholder="Una o dos frases que se ven en la lista y en el aviso."
            />
          </label>

          <div>
            <span className={adminLabelClass}>Artículo</span>
            <AdminBlogEditor
              value={body.length > 0 ? body : emptyBlogDocument()}
              onChange={setBody}
            />
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 border-t border-dash-line bg-dash-surface-2/60 px-5 py-5 sm:px-6 lg:border-l lg:border-t-0">
          <fieldset>
            <legend className={adminLabelClass}>Dónde se publica</legend>
            <BlogProductPicker value={product} onChange={onProductChange} />
          </fieldset>

          <label className="block">
            <span className={adminLabelClass}>Categoría</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className={adminSelectClass}
            >
              <option value="">Sin categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {getCategoryLabel(category.name)}
                  {category.product
                    ? ` · ${POST_PRODUCT_LABELS[category.product] ?? category.product}`
                    : ""}
                </option>
              ))}
            </select>
            {categories.length === 0 ? (
              <p className="mt-1.5 text-xs text-dash-muted">
                No hay categorías de {POST_PRODUCT_LABELS[product] ?? "este blog"}.
                Créalas en la vista Categorías.
              </p>
            ) : null}
          </label>

          <fieldset>
            <legend className={adminLabelClass}>Etiquetas</legend>
            {(tagsData?.tags ?? []).length === 0 ? (
              <p className="text-sm text-dash-muted">
                Todavía no hay etiquetas. Puedes agregarlas en la vista Etiquetas.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(tagsData?.tags ?? []).map((tag) => {
                  const selected = tagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTag(tag.id)}
                      className={togglePillClass(selected)}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>

          <div>
            <span className={adminLabelClass}>Autor</span>
            <div className="flex flex-col gap-3 rounded-[14px] border border-dash-line bg-dash-surface px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {author?.profileImage?.url ? (
                  <img
                    src={author.profileImage.url}
                    alt=""
                    className="size-10 shrink-0 rounded-full bg-dash-surface-2 object-cover"
                  />
                ) : author ? (
                  <AdminAvatar name={author.name} lastName={author.lastName} size={40} />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint-gray text-sm font-semibold text-tint-gray-fg"
                  >
                    ?
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink">
                    {author ? authorName(author) || "Sin nombre" : "Sin autor"}
                  </p>
                  <p className="text-xs text-dash-muted">
                    {!author
                      ? "En el blog no sale quién lo escribió."
                      : authorPending && postId
                        ? `${authorIsMe ? "Tú. " : ""}Se cambia al guardar el artículo.`
                        : authorIsMe
                          ? "Tú"
                          : "Sale en el blog como autor."}
                  </p>
                </div>
              </div>
              {me && !authorIsMe ? (
                <AdminButton variant="outline" size="sm" onClick={() => setChosenAuthor(me)} className="w-full">
                  Ponerme como autor
                </AdminButton>
              ) : null}
            </div>
          </div>

          <div>
            <span className={adminLabelClass}>Portada</span>
            {cover ? (
              <img
                src={cover}
                alt=""
                className="mb-3 h-40 w-full rounded-[14px] border border-dash-line bg-dash-surface-2 object-cover"
              />
            ) : (
              <div className={cn(UPLOAD_ZONE_CLASS, "mb-3 h-32")}>
                <HugeiconsIcon icon={Image01Icon} size={22} className="text-dash-faint" />
                Sin imagen
              </div>
            )}
            <label className={adminButtonClass({ variant: "outline", size: "sm", className: "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#a8561f] dark:focus-within:outline-[#ffa366]" })}>
              <HugeiconsIcon icon={Upload04Icon} size={16} />
              {cover ? "Cambiar imagen" : "Elegir imagen"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(event) => onImageChange(event.target.files?.[0])}
              />
            </label>
          </div>

          <label
            className={cn(
              optionClass(published),
              "flex min-h-11 items-start gap-3 rounded-[14px] px-3.5 py-3",
            )}
          >
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-dash-ink"
            />
            <span>
              <span className="block text-sm font-semibold text-dash-ink">
                Publicado
              </span>
              <span className="mt-0.5 block text-xs text-dash-muted">
                Si lo publicas ahora, avisamos a quienes siguen ese blog y lo
                compartimos en Facebook. Una fecha futura lo deja oculto hasta ese
                momento. Guardar uno que ya estaba publicado no vuelve a avisar.
              </span>
            </span>
          </label>

          <label className="block">
            <span className={adminLabelClass}>Fecha de publicación</span>
            <input
              type="datetime-local"
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
              className={cn(adminInputClass, "font-k-mono text-[13px]")}
            />
          </label>
        </aside>
      </div>

      <div className={MODAL_FOOTER_CLASS}>
        <AdminButton variant="ghost" onClick={onClose} disabled={saving}>
          Cancelar
        </AdminButton>
        {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
        <AdminButton type="submit" variant="dark" disabled={saving}>
          {saving ? "Guardando..." : "Guardar artículo"}
        </AdminButton>
      </div>
    </form>
  );
}
