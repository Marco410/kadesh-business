"use client";

import { useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { PROJECT_STATUS } from "kadesh/constants/constans";
import DatePickerField from "kadesh/components/shared/DatePickerField";
import { TONE_TEXT_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS } from "../clientesStyles";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  REQUIRED_MARK_CLASS,
} from "../detail_lead/detailLeadStyles";
import { projectStatusTone } from "./ProjectStatusPill";

const CREATE_STATUSES = [
  PROJECT_STATUS.PENDIENTE,
  PROJECT_STATUS.EN_PROCESO,
  PROJECT_STATUS.EN_REVISION,
] as const;

/** Brand v2 input (same as the lead-detail and quotation modals): 44px on phones, 40px from sm. */
export const projectInputClassName = `${INPUT_CLASS} min-h-11 sm:min-h-10`;

const labelClassName = FORM_LABEL_CLASS;

/** Status choice: bordered pill; the selected one in ink. The dot keeps the status tint. */
const statusChoiceClass = `inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[0.8rem] font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${FOCUS_RING_CLASS}`;

export type ProjectCreateFormValues = {
  name: string;
  serviceType: string;
  startDate: string;
  estimatedEndDate: string;
  description: string;
  urlData: string;
  status: string;
};

export default function ProjectCreateForm({
  values,
  onChange,
  extraAfterName,
  nameInputRef,
  creating,
  canSubmit,
  onSubmit,
  onCancel,
}: {
  values: ProjectCreateFormValues;
  onChange: (patch: Partial<ProjectCreateFormValues>) => void;
  extraAfterName?: ReactNode;
  nameInputRef?: RefObject<HTMLInputElement | null>;
  creating: boolean;
  canSubmit: boolean;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const hasOptional =
    Boolean(values.serviceType.trim()) ||
    Boolean(values.startDate) ||
    Boolean(values.estimatedEndDate) ||
    Boolean(values.description.trim()) ||
    Boolean(values.urlData.trim());
  const showMore = moreOpen || hasOptional;

  return (
    <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
        <div>
          <label htmlFor="project-name" className={labelClassName}>
            Nombre <span className={REQUIRED_MARK_CLASS}>*</span>
          </label>
          <input
            ref={nameInputRef}
            id="project-name"
            type="text"
            required
            autoComplete="off"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Ej. Sitio web, campaña, remodelación"
            className={projectInputClassName}
            disabled={creating}
          />
        </div>

        {extraAfterName}

        <div>
          <p className={labelClassName}>Estado</p>
          <div className="flex flex-wrap gap-1.5">
            {CREATE_STATUSES.map((opt) => {
              const selected = values.status === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ status: opt })}
                  disabled={creating}
                  aria-pressed={selected}
                  className={cn(
                    statusChoiceClass,
                    selected
                      ? "border-dash-ink bg-dash-ink text-dash-on-ink"
                      : "border-dash-line-strong bg-dash-surface text-dash-ink hover:border-dash-ink",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-[7px] shrink-0 rounded-full bg-current",
                      !selected && TONE_TEXT_CLASS[projectStatusTone(opt)],
                    )}
                  />
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-dash-line pt-3">
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            className={`-ml-1 inline-flex min-h-9 items-center gap-1 rounded-full px-1 font-k-mono text-[0.68rem] font-medium tracking-[0.07em] text-dash-muted uppercase transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`}
            aria-expanded={showMore}
          >
            Fechas, alcance y archivos
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={14}
              className={`transition-transform duration-150 ease-[cubic-bezier(0.2,0,0,1)] ${
                showMore ? "rotate-180" : ""
              }`}
            />
          </button>
          {showMore ? (
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="project-serviceType" className={labelClassName}>
                  Tipo de servicio
                </label>
                <input
                  id="project-serviceType"
                  type="text"
                  value={values.serviceType}
                  onChange={(e) => onChange({ serviceType: e.target.value })}
                  placeholder="Desarrollo web, campaña…"
                  className={projectInputClassName}
                  disabled={creating}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DatePickerField
                  id="project-startDate"
                  label="Inicio"
                  granularity="day"
                  value={values.startDate}
                  onChange={(value) => onChange({ startDate: value })}
                  isDisabled={creating}
                  highZIndex
                />
                <DatePickerField
                  id="project-estimatedEndDate"
                  label="Fin estimado"
                  granularity="day"
                  value={values.estimatedEndDate}
                  onChange={(value) => onChange({ estimatedEndDate: value })}
                  isDisabled={creating}
                  highZIndex
                />
              </div>
              <div>
                <label htmlFor="project-description" className={labelClassName}>
                  Alcance
                </label>
                <textarea
                  id="project-description"
                  rows={2}
                  value={values.description}
                  onChange={(e) => onChange({ description: e.target.value })}
                  placeholder="Qué incluye, qué no"
                  className={`${INPUT_CLASS} min-h-[72px] resize-y`}
                  disabled={creating}
                />
              </div>
              <div>
                <label htmlFor="project-urlData" className={labelClassName}>
                  Carpeta en la nube
                </label>
                <input
                  id="project-urlData"
                  type="url"
                  value={values.urlData}
                  onChange={(e) => onChange({ urlData: e.target.value })}
                  placeholder="https://…"
                  className={projectInputClassName}
                  disabled={creating}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-dash-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={creating}
          className={`${MODAL_SECONDARY_CLASS} min-h-11 sm:min-h-10`}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={creating || !canSubmit}
          className={`${MODAL_PRIMARY_CLASS} min-h-11 sm:min-h-10`}
        >
          {creating ? "Creando…" : "Crear proyecto"}
        </button>
      </div>
    </form>
  );
}
