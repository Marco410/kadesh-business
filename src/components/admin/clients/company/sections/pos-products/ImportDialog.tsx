"use client";

import { useRef, useState } from "react";
import { useMutation } from "@apollo/client";
import { adminErrorText } from "kadesh/components/admin/errors";
import { AdminButton, AdminModal } from "../../../../ui";
import { formatCents, formatStock } from "./format";
import { contentKey, downloadTemplate, readProductFile, type ParsedFile } from "./importFile";
import { ADMIN_IMPORT_POS_PRODUCTS_MUTATION, type AdminImportPosProductsResponse } from "./queries";

/** The most rows the back takes in one call. */
const BATCH = 500;
const PREVIEW_ROWS = 8;
const LISTED_PROBLEMS = 20;

type Progress = { done: number; created: number; updated: number; errors: string[] };
const NOTHING_DONE: Progress = { done: 0, created: 0, updated: 0, errors: [] };

const count = (n: number, one: string, many: string) => `${n.toLocaleString("es-MX")} ${n === 1 ? one : many}`;

/**
 * Products from an Excel or CSV file, read in the browser. One mutation for each 500 rows, one
 * after another; each batch is saved whole or not at all, and a failure goes on from that batch.
 */
export default function ImportDialog({ companyId, branch, onClose, onChanged }: { companyId: string; branch: { id: string; name: string }; onClose: () => void; onChanged: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedFile | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "reading" | "importing">("idle");
  const [importRows] = useMutation<AdminImportPosProductsResponse>(ADMIN_IMPORT_POS_PRODUCTS_MUTATION);

  const busy = status !== "idle";
  const rows = parsed?.rows ?? [];
  const withoutCode = rows.filter((row) => !row.sku && !row.barcode).length;
  const finished = !!progress && !busy && progress.done === rows.length;

  async function choose(file: File) {
    setFileName(file.name);
    setParsed(null);
    setProgress(null);
    setErrorText(null);
    setStatus("reading");
    try {
      setParsed(await readProductFile(file));
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "No pudimos leer el archivo.");
    } finally {
      setStatus("idle");
    }
  }

  async function run() {
    setStatus("importing");
    setErrorText(null);
    let current = progress ?? NOTHING_DONE;
    try {
      const key = await contentKey(rows);
      while (current.done < rows.length) {
        const start = current.done;
        const batch = rows.slice(start, start + BATCH);
        const { data } = await importRows({ variables: { companyId, branchId: branch.id, rows: batch, importKey: `${key}:${start}` } });
        const result = data?.adminImportPosProducts;
        if (!result) throw new Error("El servidor no respondió.");
        current = {
          done: start + batch.length,
          created: current.created + result.created,
          updated: current.updated + result.updated,
          errors: [...current.errors, ...result.errors.map((e) => `«${batch[e.row - 1]?.name ?? `Producto ${start + e.row}`}»: ${e.message}`)],
        };
        setProgress(current);
      }
    } catch (err) {
      setErrorText(`${adminErrorText(err, "No se pudo importar.")} ${current.done ? `Ya se procesaron ${count(current.done, "fila", "filas")}; continúa desde ahí.` : "Puedes intentarlo otra vez: no se duplica nada."}`);
    } finally {
      setStatus("idle");
      if (current.done) onChanged();
    }
  }

  return (
    <AdminModal
      open
      onClose={busy ? () => undefined : onClose}
      title="Importar productos"
      ariaLabel="Importar productos"
      subtitle={`La existencia del archivo queda en ${branch.name}`}
      size="lg"
      footer={
        <>
          <AdminButton variant="outline" size="sm" disabled={busy} onClick={onClose}>
            {finished ? "Cerrar" : "Cancelar"}
          </AdminButton>
          {rows.length && !finished ? (
            <AdminButton variant="dark" size="sm" disabled={busy} onClick={() => void run()}>
              {status === "importing" ? "Importando…" : progress?.done ? "Continuar" : `Importar ${count(rows.length, "producto", "productos")}`}
            </AdminButton>
          ) : null}
        </>
      }
    >
      <div className="space-y-5 text-sm text-dash-soft">
        <div className="space-y-2">
          <p>
            Sube un Excel (.xlsx) o CSV con los encabezados en la primera fila. Solo <b className="text-dash-ink">nombre</b> y <b className="text-dash-ink">precio</b> son obligatorios.
          </p>
          <p>
            También acepta SKU, código de barras, costo, categoría, marca, unidad, tipo, IVA, existencia y mínimo. Si el SKU o el código ya existe, <b className="text-dash-ink">solo se actualizan su precio y su costo</b>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminButton variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            {status === "reading" ? "Leyendo…" : fileName ? "Elegir otro archivo" : "Elegir archivo"}
          </AdminButton>
          <AdminButton variant="ghost" size="sm" onClick={downloadTemplate}>
            Descargar plantilla
          </AdminButton>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            aria-label="Archivo de productos"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void choose(file);
            }}
          />
        </div>

        {errorText ? (
          <p role="alert" className="font-medium text-tint-red-fg">
            {errorText}
          </p>
        ) : null}

        {parsed ? (
          <p className="[overflow-wrap:anywhere]">
            <b className="text-dash-ink">{fileName}</b>: {count(rows.length, "producto listo", "productos listos")}
            {parsed.problems.length ? ` y ${count(parsed.problems.length, "aviso", "avisos")}` : ""}.
          </p>
        ) : null}

        {progress ? (
          <div className="space-y-2" aria-live="polite">
            <progress className="h-2 w-full accent-dash-ink" max={rows.length} value={progress.done} aria-label="Avance" />
            <p className="tabular-nums">
              {finished ? "Listo: " : `${progress.done.toLocaleString("es-MX")} de ${rows.length.toLocaleString("es-MX")}: `}
              {count(progress.created, "nuevo", "nuevos")}, {count(progress.updated, "actualizado", "actualizados")}, {count(progress.errors.length, "sin importar", "sin importar")}.
            </p>
          </div>
        ) : null}

        {parsed?.problems.length ? <ProblemList title="Estas filas del archivo no se importan" items={parsed.problems} /> : null}
        {progress?.errors.length ? <ProblemList title="El POS no aceptó estos productos" items={progress.errors} /> : null}

        {withoutCode ? (
          <p className="rounded-2xl bg-dash-surface-2 px-4 py-3">
            {count(withoutCode, "producto no tiene", "productos no tienen")} SKU ni código de barras. Si después corriges el archivo, sube solo las filas que faltaron: los que no tienen SKU ni código se duplicarían.
          </p>
        ) : null}

        {rows.length && !progress ? (
          <div>
            <p className="mb-2 font-semibold text-dash-ink">Así se leyó{rows.length > PREVIEW_ROWS ? ` (primeros ${PREVIEW_ROWS})` : ""}</p>
            <ul className="divide-y divide-dash-line border-y border-dash-line">
              {rows.slice(0, PREVIEW_ROWS).map((row, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium text-dash-ink [overflow-wrap:anywhere]">{row.name}</p>
                    <p className="text-[12px] text-dash-muted [overflow-wrap:anywhere]">{[row.category, row.sku ? `SKU ${row.sku}` : null, row.barcode].filter(Boolean).join(" · ") || "Sin SKU ni código"}</p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-semibold text-dash-ink">{formatCents(row.priceCents)}</p>
                    <p className="text-[12px] text-dash-muted">{row.type === "service" ? "Servicio" : row.stockMilli == null ? "Sin contar" : formatStock(row.stockMilli, row.unit ?? "pz")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </AdminModal>
  );
}

function ProblemList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl bg-dash-surface-2 px-4 py-3">
      <p className="font-semibold text-dash-ink">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {items.slice(0, LISTED_PROBLEMS).map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
      {items.length > LISTED_PROBLEMS ? <p className="mt-1">y {(items.length - LISTED_PROBLEMS).toLocaleString("es-MX")} más.</p> : null}
    </div>
  );
}
