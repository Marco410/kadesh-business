"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@apollo/client";
import {
  TECH_FOLLOW_UP_TASK_QUERY,
  type TechFollowUpTaskVariables,
  type TechFollowUpTaskResponse,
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

interface FollowUpDetailModalProps {
  taskId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function FollowUpDetailModal({
  taskId,
  isOpen,
  onClose,
}: FollowUpDetailModalProps) {
  const { data, loading } = useQuery<
    TechFollowUpTaskResponse,
    TechFollowUpTaskVariables
  >(TECH_FOLLOW_UP_TASK_QUERY, {
    variables: { where: { id: taskId ?? "" } },
    skip: !isOpen || !taskId,
  });

  const task = data?.techFollowUpTask ?? null;

  if (!isOpen) return null;

  return (
    <ModalPortal>
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="followup-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/45 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      />
      <motion.div
        key="followup-detail-content"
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
              Detalle del seguimiento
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
                No se encontró el seguimiento.
              </p>
            ) : (
              <>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Fecha programada
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(task.scheduledDate)}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Estado
                  </p>
                  <p className="text-sm text-dash-ink">
                    {task.status}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Prioridad
                  </p>
                  <p className="text-sm text-dash-ink">
                    {task.priority}
                  </p>
                </div>
                {task.businessLead && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Empresa
                    </p>
                    <p className="text-sm text-dash-ink">
                      {task.businessLead.businessName}
                    </p>
                  </div>
                )}
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Notas
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap break-words">
                    {task.notes ?? "—"}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Registrado
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(task.createdAt)}
                  </p>
                </div>
                {task.updatedAt && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Actualizado
                    </p>
                    <p className="text-sm text-dash-ink">
                      {formatDateShort(task.updatedAt)}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
    </ModalPortal>
  );
}
