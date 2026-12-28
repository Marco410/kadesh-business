"use client";

import { AdminButton, adminInputClass } from "../../../../ui";
import { FormField, SwitchField } from "./fields";
import { formatCents, parseCents } from "./format";

export type VariantRow = {
  /** Tells the rows apart on screen. */
  key: number;
  id?: string;
  title: string;
  sku: string;
  price: string;
  cost: string;
  barcodes: string;
  /** Only for a variant that is not saved yet; later the stock changes with its own dialog. */
  stock: string;
  isActive: boolean;
  /** A saved one, to be erased when the product is saved. */
  removed?: boolean;
};

export function VariantCard({
  row,
  number,
  several,
  type,
  unit,
  branchName,
  onChange,
  onRemove,
}: {
  row: VariantRow;
  number: number;
  several: boolean;
  type: string;
  unit: string;
  branchName: string;
  onChange: (patch: Partial<VariantRow>) => void;
  /** Missing for the only one left: a product needs one. */
  onRemove?: () => void;
}) {
  const name = row.title.trim() || (several ? `Variante ${number}` : "Precio y códigos");
  if (row.removed) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-dash-line-strong px-4 py-2.5 text-sm">
        <p className="min-w-0 text-dash-muted">
          <span className="font-medium text-dash-ink">{name}</span> se eliminará al guardar.
        </p>
        <AdminButton variant="ghost" size="sm" onClick={() => onChange({ removed: false })}>
          Deshacer
        </AdminButton>
      </div>
    );
  }
  const per = type === "bulk" ? ` por ${unit}` : "";
  const input = (key: "title" | "sku" | "price" | "cost" | "stock", placeholder: string, numeric = false) =>
    function VariantInput(id: string) {
      return (
        <input
          id={id}
          className={adminInputClass}
          value={row[key]}
          inputMode={numeric ? "decimal" : undefined}
          autoComplete="off"
          placeholder={placeholder}
          onChange={(e) => onChange({ [key]: e.target.value })}
        />
      );
    };
  return (
    <div role="group" aria-label={name} className="space-y-4 rounded-2xl border border-dash-line p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-dash-ink">{name}</p>
        <SwitchField label="Activa" ariaLabel={`${name} activa`} checked={row.isActive} onChange={(isActive) => onChange({ isActive })} help="Apagada deja de venderse, pero conserva su historial." />
        {onRemove ? (
          <AdminButton variant="danger-ghost" size="sm" aria-label={`Eliminar ${name}`} onClick={onRemove}>
            Eliminar
          </AdminButton>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
        <FormField label={`Costo${per}`} help="Lo que le cuesta al negocio, con IVA. Con él calcula su ganancia. Vacío: sin costo.">
          {input("cost", "0.00", true)}
        </FormField>
        <FormField label={`Precio${per}`} help="Lo que paga el cliente, con impuestos incluidos.">
          {input("price", "0.00", true)}
        </FormField>
        <div className="col-span-2 sm:col-span-1">
          <p className="mb-1.5 min-h-5 text-[13px] font-semibold text-dash-soft">Ganancia{per}</p>
          <Profit price={parseCents(row.price)} cost={parseCents(row.cost)} />
        </div>
        <FormField label="Variante" help="La talla, el tamaño o el sabor. Vacío si el producto solo tiene una presentación.">
          {input("title", several ? "600 ml" : "(única)")}
        </FormField>
        <FormField label="SKU" help="La clave interna del negocio. Es opcional y no se repite.">
          {input("sku", "Opcional")}
        </FormField>
        <div className="col-span-2 sm:col-span-1">
          <FormField label="Códigos de barras" help="Uno o varios, separados por comas. Son los que lee el escáner de la caja.">
            {(id) => (
              <input
                id={id}
                className={adminInputClass}
                value={row.barcodes}
                autoComplete="off"
                placeholder="Escanea o escribe"
                onChange={(e) => onChange({ barcodes: e.target.value })}
                onKeyDown={(e) => {
                  // A scanner ends with Enter, which would save the product half-filled.
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  const codes = row.barcodes.trim().replace(/,$/, "");
                  if (codes) onChange({ barcodes: `${codes}, ` });
                }}
              />
            )}
          </FormField>
        </div>
        {!row.id && type !== "service" ? (
          <div className="col-span-2 sm:col-span-3">
            <FormField label={`Existencia inicial en ${branchName} (${unit})`} help="Lo que hay hoy en esa sucursal. Vacío: queda «sin contar» y se puede vender igual.">
              {input("stock", "Sin contar", true)}
            </FormField>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Follows what is being typed. A loss warns; it does not stop the save. */
function Profit({ price, cost }: { price: number | null; cost: number | null }) {
  if (!cost || price == null) return <p className="flex min-h-11 items-center text-sm text-dash-muted">Agrega costo y precio</p>;
  const profit = price - cost;
  if (profit < 0) return <p className="flex min-h-11 items-center text-sm font-semibold text-tint-amber-fg">Pierde {formatCents(-profit)}</p>;
  return (
    <p className="flex min-h-11 flex-col justify-center text-[15px] font-semibold leading-tight tabular-nums text-tint-green-fg">
      {formatCents(profit)}
      {price ? <span className="text-[12px] font-normal text-dash-muted">{Math.floor((profit * 1000) / price) / 10} % del precio</span> : null}
    </p>
  );
}
