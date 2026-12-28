"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client";
import { adminErrorText } from "kadesh/components/admin/errors";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import {
  AdminButton,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminSectionCard,
  AdminStatusBadge,
  adminSelectClass,
} from "../../../ui";
import { NAME_BUTTON_CLASS } from "../../clientsStyles";
import { formatCents, formatStock } from "./pos-products/format";
import ImportDialog from "./pos-products/ImportDialog";
import ProductForm, { ProductThumb } from "./pos-products/ProductForm";
import StockDialog from "./pos-products/StockDialog";
import {
  ADMIN_POS_CATALOG_QUERY,
  ADMIN_POS_CATALOG_SETUP_QUERY,
  type AdminPosCatalogItem,
  type AdminPosCatalogResponse,
  type AdminPosCatalogSetupResponse,
} from "./pos-products/queries";

const PAGE_SIZE = 25;
const TITLE = "Productos e inventario";
const DESCRIPTION = "Agrega, cambia o elimina productos por el negocio. Los ve al momento en su POS, y en su Actividad aparece como «Equipo de Kadesh».";

type Filter = "all" | "low" | "out" | "uncounted";
const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "low", label: "Stock bajo" },
  { value: "out", label: "Agotados" },
  { value: "uncounted", label: "Sin contar" },
];

type Branch = { id: string; name: string };

/**
 * The company's products with their stock. Queries: branches and VAT once, then one page of 25 per
 * search (300 ms), filter or page, and the page again after a change. No polling.
 */
export default function CompanyPosProducts({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminPosCatalogSetupResponse>(ADMIN_POS_CATALOG_SETUP_QUERY, {
    variables: { companyId, settingsKey: companyId },
    fetchPolicy: "cache-and-network",
  });
  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudieron cargar los productos.")} />;
  if (loading && !data) return <AdminLoadingRows rows={4} />;
  const branches = (data?.posBranches ?? []).filter((b) => b.isActive);
  if (!branches.length) {
    return (
      <AdminSectionCard title={TITLE}>
        <p className="text-sm text-dash-muted">Este negocio aún no activa Kadesh POS. Cuando lo active, aquí podrás cargar sus productos.</p>
      </AdminSectionCard>
    );
  }
  const settings = data?.posBusinessSettings;
  return <Products key={companyId} companyId={companyId} branches={branches} defaultVat={String(settings?.defaultVatBps ?? 1600)} />;
}

function Products({ companyId, branches, defaultVat }: { companyId: string; branches: Branch[]; defaultVat: string }) {
  const [branchId, setBranchId] = useState(branches[0].id);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  /** `null` closed, `""` a new one. */
  const [editing, setEditing] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [stockOf, setStockOf] = useState<AdminPosCatalogItem | null>(null);
  const q = useDebouncedValue(search.trim());

  const branch = branches.find((b) => b.id === branchId) ?? branches[0];
  const list = useQuery<AdminPosCatalogResponse>(ADMIN_POS_CATALOG_QUERY, {
    variables: { companyId, branchId: branch.id, q: q || null, filter: filter === "all" ? null : filter, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE },
    fetchPolicy: "network-only",
  });
  const result = (list.data ?? list.previousData)?.adminPosCatalog;
  const reload = () => {
    // The last product of the last page may have left it.
    if (page > 1 && result?.items.length === 1) setPage(page - 1);
    else void list.refetch().catch(() => undefined);
  };

  return (
    <AdminSectionCard
      title={TITLE}
      description={DESCRIPTION}
      action={
        <div className="flex flex-wrap gap-2">
          <AdminButton variant="outline" size="sm" onClick={() => setImporting(true)}>
            Importar
          </AdminButton>
          <AdminButton variant="dark" size="sm" onClick={() => setEditing("")}>
            Agregar producto
          </AdminButton>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <AdminSearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Nombre, SKU o código de barras"
          />
          {branches.length > 1 ? (
            <select
              aria-label="Sucursal"
              className={`${adminSelectClass} sm:w-56`}
              value={branch.id}
              onChange={(e) => {
                setBranchId(e.target.value);
                setPage(1);
              }}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        <AdminFilterChips
          options={FILTERS}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
        />

        {list.error ? (
          <AdminErrorState message={adminErrorText(list.error, "No se pudieron cargar los productos.")} />
        ) : !result ? (
          <AdminLoadingRows rows={5} />
        ) : result.items.length ? (
          <>
            <ul aria-busy={list.loading} className="divide-y divide-dash-line border-y border-dash-line">
              {result.items.map((item) => (
                <ProductRow key={item.variantId} item={item} onEdit={() => setEditing(item.productId)} onStock={() => setStockOf(item)} />
              ))}
            </ul>
            <AdminPagination totalCount={result.total} pageSize={PAGE_SIZE} currentPage={page} onPageChange={setPage} />
          </>
        ) : (
          <p className="rounded-2xl bg-dash-surface-2 px-5 py-8 text-center text-sm text-dash-muted">
            {q ? `No hay productos con «${q}».` : filter !== "all" ? "No hay productos con este filtro." : "Este negocio aún no tiene productos. Agrega el primero."}
          </p>
        )}
      </div>

      {editing != null ? (
        <ProductForm key={editing} productId={editing || null} companyId={companyId} branch={branch} defaultVat={defaultVat} onClose={() => setEditing(null)} onChanged={reload} />
      ) : null}
      {importing ? <ImportDialog companyId={companyId} branch={branch} onClose={() => setImporting(false)} onChanged={reload} /> : null}
      {stockOf ? <StockDialog key={stockOf.variantId} companyId={companyId} branch={branch} item={stockOf} onClose={() => setStockOf(null)} onChanged={reload} /> : null}
    </AdminSectionCard>
  );
}

function ProductRow({ item, onEdit, onStock }: { item: AdminPosCatalogItem; onEdit: () => void; onStock: () => void }) {
  const name = [item.name, item.variantTitle].filter(Boolean).join(" · ");
  const stock = item.stockMilli ?? 0;
  const low = item.stockCounted && !!item.minMilli && stock <= item.minMilli;
  const out = item.stockCounted && stock <= 0;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-3 py-3">
      <ProductThumb name={item.name} url={item.imageUrl} className="size-10 rounded-xl" />
      <div className="min-w-0 flex-1 basis-40">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <button type="button" onClick={onEdit} className={`${NAME_BUTTON_CLASS} min-w-0 text-[15px] [overflow-wrap:anywhere]`}>
            {name}
          </button>
          {item.isActive ? null : <AdminStatusBadge label="Inactivo" />}
          {item.needsReview ? <AdminStatusBadge label="Por revisar" tone="warning" /> : null}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-dash-muted">{[item.categoryName ?? "Sin categoría", item.sku ? `SKU ${item.sku}` : null, item.tracksStock && !item.stockCounted && stock ? "falta contarlo" : null].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="w-24 text-right tabular-nums leading-tight">
        <p className="text-[15px] font-semibold text-dash-ink">{formatCents(item.priceCents)}</p>
        <p className="mt-0.5 text-[12px] text-dash-muted">{item.costCents ? `Costo ${formatCents(item.costCents)}` : "Sin costo"}</p>
      </div>
      <div className="ml-auto flex items-center justify-end gap-1">
        {item.tracksStock ? (
          <AdminButton variant="outline" size="sm" onClick={onStock} aria-label={`Existencia de ${name}`} className={`w-28 tabular-nums ${out ? "text-tint-red-fg" : low ? "text-tint-amber-fg" : ""}`}>
            {item.stockCounted || stock ? formatStock(stock, item.unit) : "Sin contar"}
          </AdminButton>
        ) : (
          <span className="text-center text-[13px] text-dash-muted w-28">Servicio</span>
        )}
        <AdminButton variant="ghost" size="sm" onClick={onEdit} aria-label={`Editar ${name}`}>
          Editar
        </AdminButton>
      </div>
    </li>
  );
}
