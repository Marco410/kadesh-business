"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@apollo/client";
import {
  TECH_TASKS_QUERY,
  type TechTasksResponse,
  type TechTasksVariables,
} from "kadesh/components/profile/sales/queries";
import { formatDateShort } from "kadesh/utils/format-date";
import { ModalPortal } from "kadesh/components/shared";
import {
  DETAIL_LABEL_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_SM_CLASS,
  SPINNER_CLASS,
} from "./detailLeadStyles";

interface TaskDetailModalProps {
  taskId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className={DETAIL_LABEL_CLASS}>
        {label}
      </p>
      <div className="text-sm text-dash-ink whitespace-pre-wrap break-words">
        {children}
      </div>
    </div>
  );
}

/** Detalle de solo lectura de una tarea (`TechTask`) abierta desde el calendario. */
export default function TaskDetailModal({ taskId, isOpen, onClose }: TaskDetailModalProps) {
  const { data, loading } = useQuery<TechTasksResponse, TechTasksVariables>(TECH_TASKS_QUERY, {
    variables: { where: { id: { equals: taskId ?? "" } } },
    skip: !isOpen || !taskId,
  });

  const task = data?.techTasks?.[0] ?? null;

  if (!isOpen) return null;

  return (
    <ModalPortal>
      <AnimatePresence>
        <motion.div data-body-scroll-lock
          key="task-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/45 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        />
        <motion.div
          key="task-detail-content"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none"
        >
          <div
            className={`${MODAL_PANEL_CLASS} max-w-md max-h-[85vh]`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={MODAL_HEADER_CLASS}>
              <h4 className={MODAL_TITLE_SM_CLASS}>
                Detalle de la tarea
              </h4>
              <button
                type="button"
                onClick={onClose}
                className={MODAL_CLOSE_CLASS}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <span className={`${SPINNER_CLASS} size-8`} />
                </div>
              ) : !task ? (
                <p className="text-sm text-dash-muted">
                  No se encontró la tarea.
                </p>
              ) : (
                <>
                  <Field label="Título">{task.title || "Sin título"}</Field>
                  <Field label="Inicio">{formatDateShort(task.startDate)}</Field>
                  {task.dueDate ? (
                    <Field label="Fecha límite">{formatDateShort(task.dueDate)}</Field>
                  ) : null}
                  <Field label="Prioridad">{task.priority}</Field>
                  {task.statusCrm ? <Field label="Estado">{task.statusCrm.name}</Field> : null}
                  {task.businessLead ? (
                    <Field label="Empresa">{task.businessLead.businessName}</Field>
                  ) : null}
                  {task.responsible ? (
                    <Field label="Responsable">
                      {[task.responsible.name, task.responsible.lastName].filter(Boolean).join(" ")}
                    </Field>
                  ) : null}
                  <Field label="Resultado">{task.result || "—"}</Field>
                  <Field label="Comentarios">{task.comments || "—"}</Field>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </ModalPortal>
  );
}
