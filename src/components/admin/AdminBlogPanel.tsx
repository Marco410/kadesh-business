"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { getCategoryLabel } from "kadesh/components/blog/constants";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Image01Icon } from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "./analytics/analyticsStyles";
import { NAME_BUTTON_CLASS, PHONE_CARD_CLASS, tonePill } from "./clients/clientsStyles";
import {
  PUBLISH_STATE_TONE,
  SMALL_CHIP_CLASS,
  postPublishState,
  productDot,
  smallChip,
} from "./contentStyles";
import AdminBlogPostForm from "./AdminBlogPostForm";
import {
  ADMIN_BLOG_POSTS_QUERY,
  type AdminBlogPostsResponse,
} from "./blog-queries";
import {
  ADMIN_PAGE_SIZE,
  POST_PRODUCT_BADGE,
  POST_PRODUCT_LABELS,
  POST_STATUS_FILTERS,
} from "./constants";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useAdminNavigation } from "./hooks/useAdminNavigation";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  surfaceClass,
} from "./ui";

const PRODUCT_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "pet", label: "Pet", dot: productDot("pet") },
  { value: "saas", label: "SaaS", dot: productDot("saas") },
  { value: "all-products", label: "Ambos", dot: productDot("all") },
];

/** Status filters with the dot of each state (published green, draft gray). */
const STATUS_FILTER_OPTIONS = POST_STATUS_FILTERS.map((option) => ({
  ...option,
  dot:
    option.value === "published"
      ? TONE_FILL_CLASS[PUBLISH_STATE_TONE.published]
      : option.value === "draft"
        ? TONE_FILL_CLASS[PUBLISH_STATE_TONE.draft]
        : undefined,
}));

/** Lista y editor de artículos del blog (Contenido → Artículos). */
export function AdminBlogPostsPanel() {
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState("all");
  const [status, setStatus] = useState<(typeof POST_STATUS_FILTERS)[number]["value"]>(
    "all",
  );
  const [page, setPage] = useState(1);
  const { searchParams, setParams } = useAdminNavigation();
  // `?nuevo=1` (desde "+ Nuevo" de la barra) abre el editor de un artículo nuevo al llegar.
  const [editorId, setEditorId] = useState<string | null>(() =>
    searchParams.get("nuevo") ? "new" : null,
  );
  const debouncedSearch = useDebouncedValue(search);

  const where = useMemo(() => {
    const filters: Record<string, unknown>[] = [];
    const query = debouncedSearch.trim();
    if (query) {
      filters.push({ title: { contains: query, mode: "insensitive" } });
    }
    if (product === "pet" || product === "saas") {
      filters.push({ product: { equals: product } });
    }
    if (product === "all-products") {
      filters.push({ product: { equals: "all" } });
    }
    if (status === "published") filters.push({ published: { equals: true } });
    if (status === "draft") filters.push({ published: { equals: false } });
    if (filters.length === 0) return {};
    if (filters.length === 1) return filters[0];
    return { AND: filters };
  }, [debouncedSearch, product, status]);

  const { data, loading, error, refetch } = useQuery<AdminBlogPostsResponse>(
    ADMIN_BLOG_POSTS_QUERY,
    {
      variables: {
        where,
        take: ADMIN_PAGE_SIZE,
        skip: (page - 1) * ADMIN_PAGE_SIZE,
      },
      fetchPolicy: "network-only",
    },
  );

  const posts = data?.posts ?? [];
  const totalCount = data?.postsCount ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <AdminBlogPostForm
        postId={editorId}
        onClose={() => {
          setEditorId(null);
          if (searchParams.get("nuevo")) setParams({ nuevo: null });
        }}
        onSaved={() => {
          void refetch();
        }}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dash-muted max-w-xl">
          Artículos de Pet, de SaaS o de los dos. La portada es la imagen que
          se ve en la lista y al abrir el artículo.
        </p>
        {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
        <AdminButton variant="dark" icon={Add01Icon} onClick={() => setEditorId("new")} className="shrink-0">
          Nuevo artículo
        </AdminButton>
      </div>

      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Buscar por título"
        />
        <AdminFilterChips
          label="Blog"
          options={PRODUCT_FILTERS}
          value={product}
          onChange={(value) => {
            setProduct(value);
            setPage(1);
          }}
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
        <AdminErrorState message="No se pudieron cargar los artículos." />
      ) : loading && posts.length === 0 ? (
        <AdminLoadingRows />
      ) : posts.length === 0 ? (
        <AdminEmptyState
          title="No hay artículos con este filtro"
          description="Crea uno nuevo o cambia el blog y el estado."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2 md:hidden">
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} onOpen={() => setEditorId(post.id)} />
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto md:block")}>
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr>
                  <th className={cn(TH_BASE_CLASS, "px-4 py-3")}>Artículo</th>
                  <th className={cn(TH_BASE_CLASS, "px-4 py-3")}>Blog</th>
                  <th className={cn(TH_BASE_CLASS, "px-4 py-3")}>Estado</th>
                  <th className={cn(TH_BASE_CLASS, "px-4 py-3")}>Actualizado</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    onClick={() => setEditorId(post.id)}
                    className={CLICK_ROW_CLASS}
                  >
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-middle")}>
                      <span className="flex min-w-0 items-center gap-3">
                        <PostThumb url={post.image?.url} />
                        <span className="min-w-0">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setEditorId(post.id);
                            }}
                            className={NAME_BUTTON_CLASS}
                          >
                            {post.title || "Sin título"}
                          </button>
                          <PostTaxonomy post={post} />
                        </span>
                      </span>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-middle")}>
                      <ProductBadge product={post.product} />
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-4 py-3 align-middle")}>
                      <PublishedBadge published={Boolean(post.published)} publishedAt={post.publishedAt} />
                    </td>
                    <td className={cn(TD_BASE_CLASS, "whitespace-nowrap px-4 py-3 align-middle font-k-mono text-[0.72rem] text-dash-muted")}>
                      {formatDateShort(post.updatedAt, false)}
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
  );
}

function PostCard({
  post,
  onOpen,
}: {
  post: AdminBlogPostsResponse["posts"][number];
  onOpen: () => void;
}) {
  return (
    <button type="button" onClick={onOpen} className={PHONE_CARD_CLASS}>
      <span className="flex items-start gap-3">
        <PostThumb url={post.image?.url} />
        <span className="min-w-0 flex-1">
          <span className="block font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
            {post.title || "Sin título"}
          </span>
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            <ProductBadge product={post.product} />
            <PublishedBadge published={Boolean(post.published)} publishedAt={post.publishedAt} />
          </span>
          <PostTaxonomy post={post} />
        </span>
      </span>
    </button>
  );
}

/** Category and tags as gray chips (the category first). */
function PostTaxonomy({ post }: { post: AdminBlogPostsResponse["posts"][number] }) {
  const tags = post.tags.map((tag) => tag.name).filter(Boolean) as string[];
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1">
      <span className={cn(smallChip("gray"), "font-k-mono font-medium")}>{getCategoryLabel(post.category?.name)}</span>
      {tags.map((tag) => (
        <span key={tag} className={cn(SMALL_CHIP_CLASS, "border border-dash-line font-medium text-dash-muted")}>
          {tag}
        </span>
      ))}
    </span>
  );
}

function PostThumb({ url }: { url?: string | null }) {
  if (!url) {
    return (
      <span className="flex h-12 w-[72px] shrink-0 items-center justify-center rounded-[10px] border border-dash-line bg-dash-surface-2 text-dash-faint">
        <HugeiconsIcon icon={Image01Icon} size={18} />
      </span>
    );
  }
  return (
    <img
      src={url}
      alt=""
      className="h-12 w-[72px] shrink-0 rounded-[10px] border border-dash-line object-cover"
    />
  );
}

function ProductBadge({ product }: { product: string | null }) {
  return (
    <AdminStatusBadge
      label={POST_PRODUCT_LABELS[product ?? ""] ?? product ?? "—"}
      className={POST_PRODUCT_BADGE[product ?? ""] ?? POST_PRODUCT_BADGE.all}
    />
  );
}

const PUBLISH_STATE_LABEL = {
  published: "Publicado",
  scheduled: "Programado",
  draft: "Borrador",
} as const;

/** Published green; published with a future date (hidden until then) blue; draft gray. */
function PublishedBadge({ published, publishedAt }: { published: boolean; publishedAt: string | null }) {
  const state = postPublishState(published, publishedAt);
  return (
    <AdminStatusBadge
      label={PUBLISH_STATE_LABEL[state]}
      className={tonePill(PUBLISH_STATE_TONE[state])}
    />
  );
}
