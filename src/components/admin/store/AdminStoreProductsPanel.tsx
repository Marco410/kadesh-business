"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Edit02Icon, EyeIcon, LinkSquare02Icon, PlusSignIcon, StarIcon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "../analytics/analyticsStyles";
import { NAME_BUTTON_CLASS, PHONE_CARD_CLASS } from "../clients/clientsStyles";
import { StoreSourceChip, StoreStars, StoreStockChip, StoreThumb } from "./StoreChips";
import { MONEY_CLASS, MONO_CLASS } from "./storeStyles";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  adminButtonClass,
  adminSelectClass,
  surfaceClass,
} from "../ui";
import AdminStoreProductEditor from "./AdminStoreProductEditor";
import {
  ADMIN_STORE_PRODUCTS_PAGE_SIZE,
  ADMIN_STORE_TAXONOMY_TAKE,
  STORE_NEW_PRODUCT,
  STORE_SOURCE_OPTIONS,
  STORE_STATUS_CLASS,
  STORE_STATUS_DOT,
  STORE_STATUS_LABELS,
  formatCents,
  storeProductPublicUrl,
} from "./constants";
import {
  ADMIN_STORE_OPTIONS_QUERY,
  ADMIN_STORE_PRODUCTS_QUERY,
  UPDATE_ADMIN_STORE_PRODUCT_MUTATION,
  type AdminStoreOptionsResponse,
  type AdminStoreProductRow,
  type AdminStoreProductsResponse,
} from "./queries";

const STATUS_ORDER = ["active", "draft", "paused", "archived"];

const TH = cn(TH_BASE_CLASS, "px-4 py-3");
const TD = cn(TD_BASE_CLASS, "px-4 py-3 align-middle");

function metaLabel(row: AdminStoreProductRow) {
  return (
    [row.category, row.brand, row.variantsCount > 1 ? `${row.variantsCount} variantes` : null].filter(Boolean).join(" · ") ||
    "Sin categoría"
  );
}

function StatusPill({ status }: { status: string }) {
  return (
    <AdminStatusBadge
      label={STORE_STATUS_LABELS[status] ?? status}
      className={STORE_STATUS_CLASS[status] ?? STORE_STATUS_CLASS.draft}
    />
  );
}

/** Price in Inter Tight, the old price struck through in mono. */
function Price({ row, align = "right" }: { row: AdminStoreProductRow; align?: "left" | "right" }) {
  return (
    <span className={cn("flex flex-col", align === "right" ? "items-end" : "items-start")}>
      <span className={cn(MONEY_CLASS, "text-[15px]")}>{row.priceCents > 0 ? formatCents(row.priceCents) : "—"}</span>
      {row.compareAtPriceCents ? (
        <span className="font-k-mono text-[0.7rem] tabular-nums text-dash-faint line-through">
          {formatCents(row.compareAtPriceCents)}
        </span>
      ) : null}
    </span>
  );
}

function Rating({ row }: { row: AdminStoreProductRow }) {
  if (row.ratingCount <= 0) return <span className="text-xs text-dash-faint">Sin reseñas</span>;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title="Calificación y número de reseñas">
      <StoreStars rating={row.ratingAverage} size={13} />
      <span className="text-xs font-semibold tabular-nums text-dash-soft">
        {row.ratingAverage.toFixed(1)} <span className="font-normal text-dash-muted">({row.ratingCount})</span>
      </span>
    </span>
  );
}

/**
 * Tienda → Productos: every product of the store, whatever its status, with search, filters and
 * the editor. The open product lives in `?producto=` (`nuevo` opens the editor empty).
 */
export default function AdminStoreProductsPanel() {
  const searchParams = useSearchParams();
  const { setParams } = useAdminNavigation();
  const selected = searchParams.get("producto");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [outOfStock, setOutOfStock] = useState(false);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 300);

  const variables = useMemo(
    () => ({
      search: debouncedSearch.trim() || null,
      status: status || null,
      source: source || null,
      categoryId: categoryId || null,
      outOfStock: outOfStock || null,
      take: ADMIN_STORE_PRODUCTS_PAGE_SIZE,
      skip: (page - 1) * ADMIN_STORE_PRODUCTS_PAGE_SIZE,
    }),
    [categoryId, debouncedSearch, outOfStock, page, source, status],
  );

  const { data, loading, error, refetch } = useQuery<AdminStoreProductsResponse>(ADMIN_STORE_PRODUCTS_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  // Shared with the editor: Apollo answers the second one from cache.
  const { data: options } = useQuery<AdminStoreOptionsResponse>(ADMIN_STORE_OPTIONS_QUERY, {
    variables: { take: ADMIN_STORE_TAXONOMY_TAKE },
    fetchPolicy: "cache-first",
  });
  const [updateProduct] = useMutation(UPDATE_ADMIN_STORE_PRODUCT_MUTATION);
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = data?.adminStoreProducts.items ?? [];
  const total = data?.adminStoreProducts.total ?? 0;
  const statusCounts = data?.adminStoreProducts.statusCounts ?? [];
  const allCount = statusCounts.reduce((sum, entry) => sum + entry.count, 0);

  const statusOptions = [
    { value: "", label: "Todos", count: allCount },
    ...STATUS_ORDER.map((value) => ({
      value,
      label: STORE_STATUS_LABELS[value],
      count: statusCounts.find((entry) => entry.key === value)?.count ?? 0,
      dot: STORE_STATUS_DOT[value],
    })),
  ];

  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const openProduct = (id: string | null) => setParams({ producto: id }, id ? "push" : "replace");

  async function toggleFeatured(row: AdminStoreProductRow) {
    setBusyId(row.id);
    try {
      await updateProduct({ variables: { id: row.id, data: { isFeatured: !row.isFeatured } } });
      await refetch();
    } catch (err) {
      sileo.error({ title: "No se pudo cambiar", description: adminErrorText(err, "Intenta de nuevo.") });
    } finally {
      setBusyId(null);
    }
  }

  const renderActions = (row: AdminStoreProductRow) => {
    const publicUrl = row.status === "active" ? storeProductPublicUrl(row.slug) : null;
    return (
      <>
        <button
          type="button"
          onClick={() => void toggleFeatured(row)}
          disabled={busyId === row.id}
          aria-pressed={row.isFeatured}
          aria-label={row.isFeatured ? "Quitar de destacados" : "Destacar"}
          title={row.isFeatured ? "Quitar de destacados" : "Destacar en la tienda"}
          className={cn(
            "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-[1.5px] transition-colors disabled:pointer-events-none disabled:opacity-50",
            FOCUS_RING_CLASS,
            row.isFeatured
              ? "border-transparent bg-tint-amber text-tint-amber-fg"
              : "border-dash-line-strong bg-dash-surface text-dash-soft hover:border-dash-ink",
          )}
        >
          <HugeiconsIcon icon={StarIcon} size={18} className={row.isFeatured ? "fill-current" : undefined} />
        </button>
        <button
          type="button"
          onClick={() => openProduct(row.id)}
          aria-label="Editar producto"
          title="Editar producto"
          className={adminButtonClass({ variant: "outline", size: "icon-sm", className: "text-dash-soft" })}
        >
          <HugeiconsIcon icon={Edit02Icon} size={18} />
        </button>
        {publicUrl ? (
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ver en la tienda"
            title="Ver en la tienda"
            className={adminButtonClass({ variant: "outline", size: "icon-sm", className: "text-dash-soft" })}
          >
            <HugeiconsIcon icon={LinkSquare02Icon} size={18} />
          </a>
        ) : null}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminStoreProductEditor
        productId={selected}
        onClose={() => openProduct(null)}
        onSaved={() => void refetch()}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <AdminSearchInput
            value={search}
            onChange={resetPage(setSearch)}
            placeholder="Buscar por nombre, SKU o id externo"
          />
        </div>
        <AdminButton variant="dark" icon={PlusSignIcon} onClick={() => openProduct(STORE_NEW_PRODUCT)}>
          Nuevo producto
        </AdminButton>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <AdminFilterChips options={statusOptions} value={status} onChange={resetPage(setStatus)} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-sm text-dash-soft">
            <input
              type="checkbox"
              checked={outOfStock}
              onChange={(event) => resetPage(setOutOfStock)(event.target.checked)}
              className="size-4 accent-[var(--dash-ink)]"
            />
            Solo sin stock
          </label>
          <select
            value={source}
            onChange={(event) => resetPage(setSource)(event.target.value)}
            aria-label="Origen"
            className={`${adminSelectClass} sm:w-48`}
          >
            <option value="">Todos los orígenes</option>
            {STORE_SOURCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={categoryId}
            onChange={(event) => resetPage(setCategoryId)(event.target.value)}
            aria-label="Categoría"
            className={`${adminSelectClass} sm:w-56`}
          >
            <option value="">Todas las categorías</option>
            {(options?.storeCategories ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.parent ? `${category.parent.name} › ${category.name}` : category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudieron cargar los productos. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={6} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin productos"
          description={
            allCount === 0
              ? "Agrega el primero con «Nuevo producto»."
              : "Ningún producto coincide con los filtros."
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2 lg:hidden">
            {rows.map((row) => (
              <li key={row.id} className="relative">
                <button type="button" onClick={() => openProduct(row.id)} className={cn(PHONE_CARD_CLASS, "pb-16")}>
                  <span className="flex items-start gap-3">
                    <StoreThumb url={row.coverUrl} size={56} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0 font-k-display font-semibold tracking-[-0.01em] text-dash-ink">{row.name}</span>
                        <Price row={row} />
                      </span>
                      <span className={cn(MONO_CLASS, "mt-0.5 block truncate")}>{metaLabel(row)}</span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        <StatusPill status={row.status} />
                        <StoreSourceChip source={row.source} />
                        <StoreStockChip row={row} />
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Rating row={row} />
                        <span className="inline-flex items-center gap-1 text-xs tabular-nums text-dash-muted">
                          <HugeiconsIcon icon={EyeIcon} size={14} />
                          {row.viewsCount.toLocaleString("es-MX")}
                          <span className="sr-only">vistas</span>
                        </span>
                      </span>
                      {row.priceCents <= 0 ? (
                        <span className="mt-1.5 block text-xs font-medium text-tint-red-fg">Sin precio: no se muestra en la tienda</span>
                      ) : null}
                    </span>
                  </span>
                </button>
                <span className="absolute bottom-3 right-3 flex items-center gap-1.5">{renderActions(row)}</span>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto lg:block")}>
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Producto</th>
                  <th className={TH}>Estado y origen</th>
                  <th className={TH}>Stock</th>
                  <th className={cn(TH, "text-right")}>Precio</th>
                  <th className={TH}>Reseñas y vistas</th>
                  <th className={cn(TH, "text-right")}>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  return (
                    <tr key={row.id} onClick={() => openProduct(row.id)} className={CLICK_ROW_CLASS}>
                      <td className={cn(TD, "max-w-[22rem]")}>
                        <span className="flex min-w-0 items-center gap-3">
                          <StoreThumb url={row.coverUrl} size={48} />
                          <span className="min-w-0">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                openProduct(row.id);
                              }}
                              className={cn(NAME_BUTTON_CLASS, "block max-w-full truncate")}
                            >
                              {row.name}
                            </button>
                            <span className={cn(MONO_CLASS, "block truncate")}>{metaLabel(row)}</span>
                            {row.priceCents <= 0 ? (
                              <span className="block text-xs font-medium text-tint-red-fg">Sin precio: no se muestra en la tienda</span>
                            ) : null}
                          </span>
                        </span>
                      </td>
                      <td className={TD}>
                        <span className="flex flex-col items-start gap-1">
                          <StatusPill status={row.status} />
                          <StoreSourceChip source={row.source} />
                        </span>
                      </td>
                      <td className={TD}>
                        <StoreStockChip row={row} />
                      </td>
                      <td className={cn(TD, "whitespace-nowrap text-right")}>
                        <Price row={row} />
                      </td>
                      <td className={TD}>
                        <span className="flex flex-col items-start gap-1">
                          <Rating row={row} />
                          <span className="inline-flex items-center gap-1 text-xs tabular-nums text-dash-muted" title="Vistas de su página">
                            <HugeiconsIcon icon={EyeIcon} size={14} className="text-dash-faint" />
                            {row.viewsCount.toLocaleString("es-MX")}
                            <span className="sr-only">vistas</span>
                          </span>
                        </span>
                      </td>
                      <td className={cn(TD, "whitespace-nowrap")} onClick={(event) => event.stopPropagation()}>
                        <span className="flex items-center justify-end gap-1.5">
                          {renderActions(row)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <AdminPagination
        totalCount={total}
        pageSize={ADMIN_STORE_PRODUCTS_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
