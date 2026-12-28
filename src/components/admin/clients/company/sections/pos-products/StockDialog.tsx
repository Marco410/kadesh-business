"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { adminErrorText } from "kadesh/components/admin/errors";
import { AdminButton, AdminModal, AdminSegmented, adminInputClass, adminSelectClass } from "../../../../ui";
import { FormField } from "./fields";
import { formatStock, milliToText, parseMilli } from "./format";
import { ADMIN_ADJUST_POS_STOCK_MUTATION, ADMIN_SET_POS_STOCK_MINIMUM_MUTATION, type AdminPosCatalogItem } from "./queries";

type Mode = "count" | "in" | "out";

/** Same reasons as the POS (kadesh-back `POS_ADJUSTMENT_REASONS`). */
const REASONS: Record<Exclude<Mode, "count">, Array<{ value: string; label: string }>> = {
  in: [
    { value: "purchase", label: "Compra" },
    { value: "initial", label: "Inventario inicial" },
    { value: "found", label: "Encontrado" },
    { value: "other", label: "Otro motivo" },
  ],
  out: [
    { value: "waste", label: "Merma" },
    { value: "theft", label: "Robo" },
    { value: "damage", label: "Daño" },
    { value: "other", label: "Otro motivo" },
  ],
};

/** Stock and minimum of one product in one branch. One mutation for each one that changed. */
export default function StockDialog({
  companyId,
  branch,
  item,
  onClose,
  onChanged,
}: {
  companyId: string;
  branch: { id: string; name: string };
  item: AdminPosCatalogItem;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [mode, setMode] = useState<Mode>("count");
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const savedMin = milliToText(item.minMilli);
  const [min, setMin] = useState(savedMin);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [adjust, adjustState] = useMutation(ADMIN_ADJUST_POS_STOCK_MUTATION);
  const [setMinimum, minimumState] = useMutation(ADMIN_SET_POS_STOCK_MINIMUM_MUTATION);
  const busy = adjustState.loading || minimumState.loading;

  const current = item.stockMilli ?? 0;
  const milli = value.trim() ? parseMilli(value, item.type) : null;
  const next = milli == null ? null : mode === "count" ? milli : mode === "in" ? current + milli : current - milli;
  const minMilli = min.trim() ? parseMilli(min, item.type) : 0;
  const minChanged = minMilli !== (item.minMilli ?? 0);

  async function submit() {
    const rule = item.type === "bulk" ? "Usa hasta 3 decimales." : "Se vende por pieza: usa números enteros.";
    if (value.trim() && milli == null) return setErrorText(`La cantidad no es válida. ${rule}`);
    if (mode !== "count" && milli === 0) return setErrorText("La cantidad debe ser mayor que 0.");
    if (minMilli == null) return setErrorText(`El mínimo no es válido. ${rule}`);
    if (milli == null && !minChanged) return setErrorText("Escribe una cantidad o cambia el mínimo.");
    setErrorText(null);
    try {
      // The minimum first: repeating it after a failure changes nothing, repeating an entry would.
      if (minChanged) await setMinimum({ variables: { companyId, branchId: branch.id, variantId: item.variantId, minMilli } });
      if (milli != null) {
        await adjust({
          variables: {
            companyId,
            branchId: branch.id,
            mode: mode === "count" ? "set" : "add",
            reason: mode === "count" ? "count" : reason || REASONS[mode][0].value,
            note: note.trim() || null,
            lines: [{ variantId: item.variantId, valueMilli: mode === "out" ? -milli : milli }],
          },
        });
      }
      sileo.success({ title: "Existencia guardada" });
      onChanged();
      onClose();
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar la existencia."));
    }
  }

  return (
    <AdminModal
      open
      onClose={busy ? () => undefined : onClose}
      title="Existencia"
      ariaLabel="Existencia"
      subtitle={`${[item.name, item.variantTitle].filter(Boolean).join(" · ")} · ${branch.name}`}
    >
      <form
        className="space-y-5"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void submit();
        }}
      >
        <p className="text-sm text-dash-soft">
          Ahora: <b className="text-dash-ink">{item.stockCounted ? formatStock(current, item.unit) : "sin contar"}</b>
          {!item.stockCounted && current ? ` (el sistema lleva ${formatStock(current, item.unit)})` : ""}
        </p>
        <AdminSegmented
          ariaLabel="Qué hacer"
          items={[
            { id: "count" as Mode, label: "Contar" },
            { id: "in" as Mode, label: "Entrada" },
            { id: "out" as Mode, label: "Salida" },
          ]}
          value={mode}
          onChange={(v) => {
            setMode(v);
            setReason("");
            setErrorText(null);
          }}
        />
        <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">
          <FormField label={`${mode === "count" ? "Cuánto hay" : mode === "in" ? "Cuánto entra" : "Cuánto sale"} (${item.unit})`}>
            {(id) => <input id={id} className={adminInputClass} inputMode="decimal" autoFocus value={value} placeholder="0" onChange={(e) => setValue(e.target.value)} />}
          </FormField>
          {mode === "count" ? null : (
            <FormField label="Motivo">
              {(id) => (
                <select id={id} className={adminSelectClass} value={reason || REASONS[mode][0].value} onChange={(e) => setReason(e.target.value)}>
                  {REASONS[mode].map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          )}
          <FormField label={`Avisar cuando queden (${item.unit})`} help="El mínimo: al llegar ahí, el negocio lo ve en «Stock bajo». Con 0 no avisa.">
            {(id) => <input id={id} className={adminInputClass} inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} />}
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Nota (opcional)">{(id) => <input id={id} className={adminInputClass} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />}</FormField>
          </div>
        </div>
        {next != null ? (
          <p aria-live="polite" className="rounded-2xl bg-dash-surface-2 px-4 py-3 text-sm text-dash-soft">
            Quedará en <b className={next < 0 ? "text-tint-red-fg" : "text-dash-ink"}>{formatStock(next, item.unit)}</b>
          </p>
        ) : null}
        {errorText ? (
          <p role="alert" className="text-sm font-medium text-tint-red-fg">
            {errorText}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <AdminButton variant="outline" size="sm" disabled={busy} onClick={onClose}>
            Cancelar
          </AdminButton>
          <AdminButton type="submit" variant="dark" size="sm" disabled={busy}>
            {busy ? "Guardando…" : "Guardar"}
          </AdminButton>
        </div>
      </form>
    </AdminModal>
  );
}
