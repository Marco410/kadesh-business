"use client";

import { PIPELINE_STATUS } from "kadesh/constants/constans";
import { cn } from "kadesh/utils/cn";
import { GHOST_PILL_CLASS } from "../clientesStyles";
import { INPUT_CLASS } from "./detailLeadStyles";

const PIPELINE_OPTIONS = Object.values(PIPELINE_STATUS);

const selectClassName = cn(INPUT_CLASS, "h-10");

const labelClassName = "mb-1.5 flex min-h-8 items-center text-sm text-dash-muted";

export default function LeadPipelineNotesFields({
  pipelineStatus,
  onPipelineStatusChange,
  notes,
  onNotesChange,
  className = "p-4",
  saving = false,
  notesDirty = false,
  onSaveNotes,
  readOnly = false,
}: {
  pipelineStatus: string;
  onPipelineStatusChange: (value: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  className?: string;
  saving?: boolean;
  notesDirty?: boolean;
  onSaveNotes?: () => void;
  readOnly?: boolean;
}) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-[minmax(12rem,16rem)_1fr] gap-3 ${className}`}>
      <div>
        <label htmlFor="lead-pipeline" className={labelClassName}>
          Estatus
        </label>
        <select
          id="lead-pipeline"
          value={pipelineStatus}
          onChange={(e) => onPipelineStatusChange(e.target.value)}
          className={selectClassName}
          aria-label="Estado del pipeline"
          title="Se guarda al elegir"
          disabled={saving || readOnly}
        >
          <option value="">—</option>
          {PIPELINE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <p className="sr-only" aria-live="polite">
          {saving ? "Guardando estatus" : "El estatus se guarda al elegir"}
        </p>
      </div>
      <div>
        <div className="mb-1.5 flex min-h-8 items-center justify-between gap-2">
          <label htmlFor="lead-notes" className="block text-sm text-dash-muted">
            Notas
          </label>
          {onSaveNotes && !readOnly ? (
            <button
              type="button"
              onClick={onSaveNotes}
              disabled={saving || !notesDirty}
              className={cn(GHOST_PILL_CLASS, "h-8 px-3.5 text-xs")}
            >
              {saving ? "Guardando…" : "Guardar"}
            </button>
          ) : null}
        </div>
        <textarea
          id="lead-notes"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={2}
          placeholder="Notas del cliente..."
          disabled={saving || readOnly}
          readOnly={readOnly}
          className={cn(INPUT_CLASS, "min-h-[42px] resize-y leading-relaxed")}
        />
      </div>
    </div>
  );
}
