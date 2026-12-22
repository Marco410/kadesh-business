"use client";

import { useState } from "react";
import { useApolloClient, useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, FileImportIcon, Upload02Icon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { useUser } from "kadesh/utils/UserContext";
import ClientLeadAutocomplete from "kadesh/components/shared/ClientLeadAutocomplete";
import {
  IMPORT_WHATSAPP_CHAT_EXPORT_MUTATION,
  PREVIEW_WHATSAPP_CHAT_EXPORT_QUERY,
  type ImportWhatsAppChatExportResponse,
  type ImportWhatsAppChatExportVariables,
  type PreviewWhatsAppChatExportResponse,
  type PreviewWhatsAppChatExportVariables,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { ToneIcon } from "kadesh/components/app-shell";
import {
  CARD_TITLE_CLASS,
  CONFIG_CARD_CLASS,
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  inkPillClass,
  toneChipClass,
} from "./whatsappStyles";

type ImportRow = {
  rowId: string;
  file: File;
  content: string | null;
  previewLoading: boolean;
  previewError: string | null;
  messageCount: number | null;
  senderNames: string[];
  selectedSender: string;
  leadId: string | null;
  status: "idle" | "importing" | "done" | "error";
  resultMessage: string | null;
};

let rowCounter = 0;

export function WhatsAppChatImportSection() {
  const { user } = useUser();
  const client = useApolloClient();
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [importing, setImporting] = useState(false);

  const [importChatExport] = useMutation<
    ImportWhatsAppChatExportResponse,
    ImportWhatsAppChatExportVariables
  >(IMPORT_WHATSAPP_CHAT_EXPORT_MUTATION);

  const updateRow = (rowId: string, patch: Partial<ImportRow>) => {
    setRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newRows: ImportRow[] = Array.from(fileList).map((file) => ({
      rowId: `row-${rowCounter++}`,
      file,
      content: null,
      previewLoading: true,
      previewError: null,
      messageCount: null,
      senderNames: [],
      selectedSender: "",
      leadId: null,
      status: "idle",
      resultMessage: null,
    }));
    setRows((prev) => [...prev, ...newRows]);

    for (const row of newRows) {
      try {
        const content = await row.file.text();
        const result = await client.query<
          PreviewWhatsAppChatExportResponse,
          PreviewWhatsAppChatExportVariables
        >({
          query: PREVIEW_WHATSAPP_CHAT_EXPORT_QUERY,
          variables: { content },
          fetchPolicy: "no-cache",
        });
        const payload = result.data?.previewWhatsAppChatExport;
        updateRow(row.rowId, {
          content,
          previewLoading: false,
          previewError: payload?.success ? null : payload?.message || "No se pudo leer el archivo",
          messageCount: payload?.messageCount ?? 0,
          senderNames: payload?.senderNames ?? [],
        });
      } catch (err) {
        updateRow(row.rowId, {
          previewLoading: false,
          previewError: friendlyErrorText(err, "No se pudo leer el archivo"),
        });
      }
    }
  };

  const readyRows = rows.filter((r) => r.leadId && r.content && r.status !== "done");

  const handleImportAll = async () => {
    if (readyRows.length === 0) return;
    setImporting(true);
    for (const row of readyRows) {
      updateRow(row.rowId, { status: "importing" });
      try {
        const result = await importChatExport({
          variables: {
            businessLeadId: row.leadId as string,
            fileName: row.file.name,
            content: row.content as string,
            leadSenderName: row.selectedSender || null,
          },
        });
        const payload = result.data?.importWhatsAppChatExport;
        if (!payload?.success) {
          updateRow(row.rowId, {
            status: "error",
            resultMessage: payload?.message || "No se pudo importar",
          });
          continue;
        }
        updateRow(row.rowId, { status: "done", resultMessage: payload.message });
      } catch (err) {
        updateRow(row.rowId, {
          status: "error",
          resultMessage: friendlyErrorText(err, "No se pudo importar"),
        });
      }
    }
    setImporting(false);
    sileo.success({ title: "Importación terminada" });
  };

  return (
    <section className={CONFIG_CARD_CLASS}>
      <div className="flex items-center gap-2">
        <ToneIcon icon={FileImportIcon} tone="gray" size="card" />
        <h3 className={CARD_TITLE_CLASS}>
          Importar historial de chats
        </h3>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-dash-muted">
        Sube el .txt que exporta WhatsApp por conversación (en el chat, menú → Más → Exportar
        chat). Elige a qué lead pertenece cada archivo antes de importar. Si todavía no
        conectaste tu número arriba, exporta tus chats ahora — después de conectarlo a la Cloud
        API ya no vas a poder sacarlos desde la app de WhatsApp.
      </p>

      <label className={`mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full border border-dashed border-dash-line-strong bg-dash-surface px-4 text-sm font-medium text-dash-ink transition-colors hover:border-dash-ink has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[#a8561f] dark:has-[input:focus-visible]:outline-[#ffa366]`}>
        <HugeiconsIcon icon={Upload02Icon} size={18} />
        Elegir archivos .txt
        <input
          type="file"
          accept=".txt"
          multiple
          className="hidden"
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {rows.length > 0 && (
        <div className="mt-5 space-y-4">
          {rows.map((row) => (
            <div
              key={row.rowId}
              className="rounded-2xl border border-dash-line bg-dash-surface-2 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-k-mono text-[0.8rem] font-medium text-dash-ink">
                  {row.file.name}
                </span>
                {row.status === "done" && (
                  <span className={toneChipClass("green")}>
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} />
                    Importado
                  </span>
                )}
              </div>

              {row.previewLoading ? (
                <p className="mt-1 text-xs text-dash-muted">Leyendo...</p>
              ) : row.previewError ? (
                <p className="mt-1 text-xs font-medium text-tint-red-fg">{row.previewError}</p>
              ) : (
                <p className="mt-1 font-k-mono text-[0.7rem] tabular-nums text-dash-muted">
                  {row.messageCount} mensajes detectados
                </p>
              )}

              {!row.previewError && !row.previewLoading && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <ClientLeadAutocomplete
                    userId={user?.id ?? ""}
                    selectedLeadId={row.leadId}
                    onSelectedLeadIdChange={(id) => updateRow(row.rowId, { leadId: id })}
                    label="Lead"
                    placeholder="Buscar lead por nombre"
                  />
                  {row.senderNames.length > 0 && (
                    <div>
                      <label className={FORM_LABEL_CLASS}>
                        ¿Cuál de estos eres tú? (opcional)
                      </label>
                      <select
                        value={row.selectedSender}
                        onChange={(e) => updateRow(row.rowId, { selectedSender: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        <option value="">Sin identificar</option>
                        {row.senderNames.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {row.resultMessage && (
                <p
                  className={`mt-2 text-xs ${
                    row.status === "error" ? "font-medium text-tint-red-fg" : "font-medium text-tint-green-fg"
                  }`}
                >
                  {row.resultMessage}
                </p>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => void handleImportAll()}
            disabled={importing || readyRows.length === 0}
            // Ink: the screen's one orange is «Conectar» in the guide.
            className={inkPillClass("lg")}
          >
            {importing ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
                Importando...
              </>
            ) : (
              `Importar todo (${readyRows.length})`
            )}
          </button>
        </div>
      )}
    </section>
  );
}
