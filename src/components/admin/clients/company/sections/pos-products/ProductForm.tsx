"use client";

import { useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@apollo/client";
import type { DocumentNode } from "graphql";
import { sileo } from "sileo";
import { adminErrorText } from "kadesh/components/admin/errors";
import { AdminButton, AdminErrorState, AdminLoadingRows, AdminModal, adminInputClass, adminSelectClass } from "../../../../ui";
import { FormField, SwitchField } from "./fields";
import { centsToText, parseCents, parseMilli, shrinkPhoto, TYPE_OPTIONS, UNIT_OPTIONS, VAT_OPTIONS } from "./format";
import {
  ADMIN_ADJUST_POS_STOCK_MUTATION,
  ADMIN_CREATE_POS_BRAND_MUTATION,
  ADMIN_CREATE_POS_CATEGORY_MUTATION,
  ADMIN_DELETE_POS_PRODUCT_MUTATION,
  ADMIN_POS_GROUPS_QUERY,
  ADMIN_POS_PRODUCT_QUERY,
  ADMIN_SAVE_POS_PRODUCT_MUTATION,
  ADMIN_SET_POS_PRODUCT_IMAGE_MUTATION,
  type AdminPosGroup,
  type AdminPosGroupsResponse,
  type AdminPosProduct,
  type AdminPosProductResponse,
} from "./queries";
import { VariantCard, type VariantRow } from "./VariantCard";

type Props = {
  companyId: string;
  branch: { id: string; name: string };
  /** VAT of a new product, as the business configured it. */
  defaultVat: string;
  onClose: () => void;
  /** The list must be read again. */
  onChanged: () => void;
};

let nextKey = 0;
const emptyVariant = (): VariantRow => ({ key: nextKey++, title: "", sku: "", price: "", cost: "", barcodes: "", stock: "", isActive: true });

const FORM_ID = "admin-pos-product";

/**
 * Create or edit a product of the business. Queries: the product (when editing) and its categories
 * and brands when it opens; one mutation to save, plus one more if a new variant brings its stock.
 */
export default function ProductForm({ productId, ...props }: Props & { productId: string | null }) {
  const product = useQuery<AdminPosProductResponse>(ADMIN_POS_PRODUCT_QUERY, {
    variables: { id: productId },
    skip: !productId,
    fetchPolicy: "network-only",
    nextFetchPolicy: "cache-only",
  });
  const saved = product.data?.posProduct ?? null;
  if (!productId || saved) return <Editor key={saved?.id ?? "new"} saved={saved} {...props} />;
  return (
    <AdminModal open onClose={props.onClose} title="Editar producto" ariaLabel="Editar producto" size="lg">
      {product.loading ? <AdminLoadingRows rows={4} /> : <AdminErrorState message={adminErrorText(product.error, "No encontramos ese producto.")} />}
    </AdminModal>
  );
}

function Editor({ saved, companyId, branch, defaultVat, onClose, onChanged }: Props & { saved: AdminPosProduct | null }) {
  const [name, setName] = useState(saved?.name ?? "");
  const [description, setDescription] = useState(saved?.description ?? "");
  const [type, setType] = useState(saved?.type ?? "piece");
  const [unit, setUnit] = useState(saved?.unit ?? "pz");
  const [vat, setVat] = useState(saved ? (saved.vatExempt ? "exempt" : String(saved.taxBps)) : defaultVat);
  const [ieps, setIeps] = useState(saved?.iepsBps ? String(saved.iepsBps / 100) : "");
  const [satProductKey, setSatProductKey] = useState(saved?.satProductKey ?? "");
  const [satUnitKey, setSatUnitKey] = useState(saved?.satUnitKey ?? "");
  const [sellWithoutStock, setSellWithoutStock] = useState(saved?.sellWithoutStock ?? false);
  const [isActive, setIsActive] = useState(saved?.isActive ?? true);
  const [categoryId, setCategoryId] = useState(saved?.category?.id ?? "");
  const [brandId, setBrandId] = useState(saved?.brand?.id ?? "");
  const [variants, setVariants] = useState<VariantRow[]>(() =>
    saved?.variants.length
      ? saved.variants.map((v) => ({
          key: nextKey++,
          id: v.id,
          title: v.title,
          sku: v.sku ?? "",
          price: (v.priceCents / 100).toFixed(2),
          cost: centsToText(v.costCents),
          barcodes: v.barcodes.map((b) => b.code).join(", "),
          stock: "",
          isActive: v.isActive,
        }))
      : [emptyVariant()],
  );
  const [errorText, setErrorText] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const groups = useQuery<AdminPosGroupsResponse>(ADMIN_POS_GROUPS_QUERY, { variables: { companyId }, fetchPolicy: "cache-first" });
  const [save, saveState] = useMutation<{ adminSavePosProduct: { productId: string; variantIds: string[] } }>(ADMIN_SAVE_POS_PRODUCT_MUTATION);
  const [adjust, adjustState] = useMutation(ADMIN_ADJUST_POS_STOCK_MUTATION);
  const [remove, removeState] = useMutation(ADMIN_DELETE_POS_PRODUCT_MUTATION);
  const busy = saveState.loading || adjustState.loading || removeState.loading;

  const left = variants.filter((v) => !v.removed).length;
  const unitShown = type === "service" ? "serv" : unit;
  const patchVariant = (key: number, patch: Partial<VariantRow>) => setVariants((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  /** A new one just goes; a saved one waits for «Guardar», and can be brought back until then. */
  function removeVariant(row: VariantRow) {
    if (row.id) patchVariant(row.key, { removed: true });
    else setVariants((rows) => rows.filter((r) => r.key !== row.key));
  }

  async function submit() {
    if (!name.trim()) return setErrorText("Escribe el nombre del producto.");
    const kept = variants.filter((v) => !v.removed);
    const rows: Array<Record<string, unknown>> = [];
    const stock: Array<number | null> = [];
    for (const [i, v] of kept.entries()) {
      const where = kept.length > 1 ? ` en «${v.title.trim() || `Variante ${i + 1}`}»` : "";
      const priceCents = parseCents(v.price);
      if (priceCents == null) return setErrorText(`Escribe un precio válido${where}.`);
      // Blank is 0, «sin costo»: the back keeps the old cost when it gets nothing.
      const costCents = v.cost.trim() ? parseCents(v.cost) : 0;
      if (costCents == null) return setErrorText(`El costo no es válido${where}.`);
      const hasStock = !v.id && type !== "service" && !!v.stock.trim();
      const milli = hasStock ? parseMilli(v.stock, type) : null;
      if (hasStock && milli == null) {
        return setErrorText(`La existencia no es válida${where}. ${type === "bulk" ? "Usa hasta 3 decimales." : "Se vende por pieza: usa números enteros."}`);
      }
      stock.push(milli);
      rows.push({
        id: v.id ?? null,
        title: v.title.trim(),
        sku: v.sku.trim() || null,
        priceCents,
        costCents,
        barcodes: v.barcodes.split(/[,\s]+/).filter(Boolean),
        isActive: v.isActive,
      });
    }
    const iepsPercent = ieps.trim() ? Number(ieps.replace(",", ".")) : 0;
    if (!Number.isFinite(iepsPercent) || iepsPercent < 0 || iepsPercent > 100) return setErrorText("El IEPS va de 0 a 100 %.");
    setErrorText(null);

    let variantIds: string[];
    try {
      const { data } = await save({
        variables: {
          companyId,
          input: {
            id: saved?.id ?? null,
            name: name.trim(),
            description: description.trim(),
            type,
            unit: unitShown,
            taxBps: vat === "exempt" ? 0 : Number(vat),
            vatExempt: vat === "exempt",
            iepsBps: Math.round(iepsPercent * 100),
            satProductKey: satProductKey.trim(),
            satUnitKey: satUnitKey.trim(),
            sellWithoutStock,
            isActive,
            categoryId: categoryId || null,
            brandId: brandId || null,
            variants: rows,
            removedVariantIds: variants.flatMap((v) => (v.removed && v.id ? [v.id] : [])),
          },
        },
      });
      variantIds = data?.adminSavePosProduct.variantIds ?? [];
    } catch (err) {
      return setErrorText(adminErrorText(err, "No se pudo guardar el producto."));
    }

    // The ids come back in the order of `rows`.
    const lines = stock.flatMap((valueMilli, i) => (valueMilli == null || !variantIds[i] ? [] : [{ variantId: variantIds[i], valueMilli }]));
    if (lines.length) {
      try {
        await adjust({ variables: { companyId, branchId: branch.id, mode: "set", reason: "initial", lines } });
      } catch (err) {
        // The product is saved: closing avoids creating it twice, and the stock has its own dialog.
        sileo.error({ title: `El producto se guardó, pero su existencia no. ${adminErrorText(err, "Captúrala desde la lista.")}` });
        onChanged();
        return onClose();
      }
    }
    sileo.success({ title: saved ? "Producto guardado" : "Producto agregado: el negocio ya lo ve en su POS" });
    onChanged();
    onClose();
  }

  async function erase() {
    if (!saved) return;
    setErrorText(null);
    try {
      await remove({ variables: { companyId, productId: saved.id } });
      sileo.success({ title: "Producto eliminado" });
      onChanged();
      onClose();
    } catch (err) {
      setConfirmDelete(false);
      setErrorText(adminErrorText(err, "No se pudo eliminar el producto."));
    }
  }

  const title = saved ? "Editar producto" : "Producto nuevo";
  return (
    <AdminModal
      open
      onClose={busy ? () => undefined : onClose}
      title={title}
      ariaLabel={title}
      size="lg"
      footer={
        <>
          {errorText ? (
            <p role="alert" className="w-full text-sm font-medium text-tint-red-fg">
              {errorText}
            </p>
          ) : null}
          {saved ? (
            <div className="mr-auto flex flex-wrap items-center gap-2">
              {confirmDelete ? (
                <>
                  <span className="text-sm text-dash-ink">¿Eliminarlo para siempre?</span>
                  <AdminButton variant="danger" size="sm" disabled={busy} onClick={() => void erase()}>
                    {removeState.loading ? "Eliminando…" : "Sí, eliminar"}
                  </AdminButton>
                  <AdminButton variant="ghost" size="sm" disabled={busy} onClick={() => setConfirmDelete(false)}>
                    No
                  </AdminButton>
                </>
              ) : (
                <AdminButton variant="danger-ghost" size="sm" disabled={busy} onClick={() => setConfirmDelete(true)}>
                  Eliminar producto
                </AdminButton>
              )}
            </div>
          ) : null}
          <AdminButton variant="outline" size="sm" disabled={busy} onClick={onClose}>
            Cancelar
          </AdminButton>
          <AdminButton type="submit" form={FORM_ID} variant="dark" size="sm" disabled={busy}>
            {saveState.loading || adjustState.loading ? "Guardando…" : "Guardar"}
          </AdminButton>
        </>
      }
    >
      <form
        id={FORM_ID}
        className="space-y-5"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void submit();
        }}
      >
        {saved?.needsReview ? <p className="rounded-2xl bg-dash-surface-2 px-4 py-3 text-sm text-dash-soft">Lo dieron de alta desde la caja. Revisa los datos: al guardar deja de estar «por revisar».</p> : null}
        {saved ? (
          <ProductPhoto companyId={companyId} productId={saved.id} initialUrl={saved.image?.url ?? null} onChanged={onChanged} />
        ) : (
          <p className="text-sm text-dash-muted">Guarda el producto y vuelve a abrirlo para agregarle una foto.</p>
        )}
        <FormField label="Nombre">
          {(id) => <input id={id} className={adminInputClass} value={name} maxLength={160} autoFocus={!saved} onChange={(e) => setName(e.target.value)} />}
        </FormField>
        <div className="grid gap-x-3 gap-y-4 sm:grid-cols-3">
          <FormField label="Se vende" help="Por pieza usa cantidades enteras. A granel acepta decimales, como 0.250 kg. Un servicio no lleva existencia.">
            {(id) => (
              <select
                id={id}
                className={adminSelectClass}
                value={type}
                onChange={(e) => {
                  const next = e.target.value;
                  setType(next);
                  if (next === "bulk" && unit === "pz") setUnit("kg");
                  else if (next === "piece" && (unit === "kg" || unit === "serv")) setUnit("pz");
                }}
              >
                <Options items={TYPE_OPTIONS} />
              </select>
            )}
          </FormField>
          <FormField label="Unidad">
            {(id) => (
              <select id={id} className={adminSelectClass} value={unitShown} disabled={type === "service"} onChange={(e) => setUnit(e.target.value)}>
                <Options items={type === "service" || unit === "serv" ? [...UNIT_OPTIONS, { value: "serv", label: "Servicio" }] : UNIT_OPTIONS} />
              </select>
            )}
          </FormField>
          <FormField label="IVA" help="Ya va incluido en el precio. Si el negocio no cobra IVA, se vende sin él aunque aquí tenga una tasa.">
            {(id) => (
              <select id={id} className={adminSelectClass} value={vat} onChange={(e) => setVat(e.target.value)}>
                <Options items={VAT_OPTIONS} />
              </select>
            )}
          </FormField>
          <GroupField label="Categoría" none="Sin categoría" companyId={companyId} mutation={ADMIN_CREATE_POS_CATEGORY_MUTATION} items={groups.data?.posCategories ?? []} value={categoryId} onChange={setCategoryId} onError={setErrorText} />
          <GroupField label="Marca" none="Sin marca" companyId={companyId} mutation={ADMIN_CREATE_POS_BRAND_MUTATION} items={groups.data?.posBrands ?? []} value={brandId} onChange={setBrandId} onError={setErrorText} />
          <FormField label="IEPS % (opcional)" help="Impuesto a productos como refrescos, botanas, alcohol o cigarros. Va incluido en el precio. Si no aplica, déjalo vacío.">
            {(id) => <input id={id} className={adminInputClass} inputMode="decimal" value={ieps} placeholder="0" onChange={(e) => setIeps(e.target.value)} />}
          </FormField>
        </div>

        <section aria-label="Precios y códigos" className="space-y-3">
          {variants.map((row, i) => (
            <VariantCard
              key={row.key}
              row={row}
              number={i + 1}
              several={left > 1}
              type={type}
              unit={unitShown}
              branchName={branch.name}
              onChange={(patch) => patchVariant(row.key, patch)}
              onRemove={left > 1 ? () => removeVariant(row) : undefined}
            />
          ))}
          <AdminButton variant="outline" size="sm" onClick={() => setVariants((rows) => [...rows, emptyVariant()])}>
            Agregar variante
          </AdminButton>
        </section>

        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <SwitchField label="Activo" checked={isActive} onChange={setIsActive} help="Apagado no aparece en la caja, pero conserva su historial." />
          <SwitchField label="Vender sin existencia" checked={sellWithoutStock} onChange={setSellWithoutStock} help="La caja lo deja vender aunque el sistema diga que ya no hay." />
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-dash-muted">Datos para factura y descripción (opcional)</summary>
          <div className="mt-3 grid gap-x-3 gap-y-4 sm:grid-cols-2">
            <FormField label="Clave de producto SAT">{(id) => <input id={id} className={adminInputClass} value={satProductKey} maxLength={8} onChange={(e) => setSatProductKey(e.target.value)} />}</FormField>
            <FormField label="Clave de unidad SAT">{(id) => <input id={id} className={adminInputClass} value={satUnitKey} maxLength={3} onChange={(e) => setSatUnitKey(e.target.value)} />}</FormField>
            <div className="sm:col-span-2">
              <FormField label="Descripción">{(id) => <input id={id} className={adminInputClass} value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} />}</FormField>
            </div>
          </div>
        </details>
      </form>
    </AdminModal>
  );
}

function Options({ items }: { items: Array<{ value: string; label: string }> }): ReactNode {
  return items.map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ));
}

const NEW_GROUP = "__new";

/** Category or brand of the business, with «Agregar nueva» on the spot: a new business has none. */
function GroupField({
  label,
  none,
  companyId,
  mutation,
  items,
  value,
  onChange,
  onError,
}: {
  label: string;
  none: string;
  companyId: string;
  mutation: DocumentNode;
  items: AdminPosGroup[];
  value: string;
  onChange: (id: string) => void;
  onError: (message: string | null) => void;
}) {
  const [name, setName] = useState<string | null>(null);
  const [create, { loading }] = useMutation<{ created: AdminPosGroup }>(mutation, { refetchQueries: ["AdminPosGroups"], awaitRefetchQueries: true });

  async function add() {
    const clean = name?.trim();
    if (!clean) return setName(null);
    const same = items.find((g) => g.name.trim().toLowerCase() === clean.toLowerCase());
    if (same) {
      onChange(same.id);
      return setName(null);
    }
    onError(null);
    try {
      const { data } = await create({ variables: { companyId, name: clean } });
      if (data?.created) onChange(data.created.id);
      setName(null);
    } catch (err) {
      onError(adminErrorText(err, `No se pudo agregar la ${label.toLowerCase()}.`));
    }
  }

  return (
    <FormField label={label}>
      {(id) =>
        name == null ? (
          <select id={id} className={adminSelectClass} value={value} onChange={(e) => (e.target.value === NEW_GROUP ? setName("") : onChange(e.target.value))}>
            <option value="">{none}</option>
            {items.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
            <option value={NEW_GROUP}>+ Agregar nueva…</option>
          </select>
        ) : (
          <div className="flex gap-2">
            <input
              id={id}
              className={adminInputClass}
              value={name}
              autoFocus
              maxLength={80}
              placeholder="Nombre"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                void add();
              }}
            />
            <AdminButton variant="outline" size="sm" className="h-11" disabled={loading} onClick={() => void add()}>
              {name.trim() ? "Agregar" : "Volver"}
            </AdminButton>
          </div>
        )
      }
    </FormField>
  );
}

/** Saved on its own, without waiting for «Guardar». */
function ProductPhoto({ companyId, productId, initialUrl, onChanged }: { companyId: string; productId: string; initialUrl: string | null; onChanged: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [setImage] = useMutation<{ adminSetPosProductImage: { imageUrl: string | null } }>(ADMIN_SET_POS_PRODUCT_IMAGE_MUTATION);

  async function change(file: File | null) {
    setBusy(true);
    setErrorText(null);
    try {
      const { data } = await setImage({ variables: { companyId, productId, image: file ? await shrinkPhoto(file) : null } });
      setUrl(data?.adminSetPosProductImage.imageUrl ?? null);
      onChanged();
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar la foto."));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <ProductThumb name="" url={url} className="size-20 rounded-2xl" />
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <AdminButton variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? "Guardando foto…" : url ? "Cambiar foto" : "Subir foto"}
          </AdminButton>
          {url ? (
            <AdminButton variant="ghost" size="sm" disabled={busy} onClick={() => void change(null)}>
              Quitar
            </AdminButton>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Foto del producto"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void change(file);
          }}
        />
        <p className="text-[12px] text-dash-muted">JPG, PNG o WebP. Se guarda al momento.</p>
        {errorText ? (
          <p role="alert" className="text-sm text-tint-red-fg">
            {errorText}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function ProductThumb({ name, url, className }: { name: string; url: string | null; className: string }) {
  if (url) {
    // Signed URL from storage: no Next image optimizer in between.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" loading="lazy" className={`shrink-0 object-cover ${className}`} />;
  }
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center bg-dash-surface-2 text-sm font-semibold text-dash-muted ${className}`}>
      {name.trim()[0]?.toUpperCase() ?? ""}
    </span>
  );
}
