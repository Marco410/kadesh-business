"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@apollo/client";
import {
  TECH_SALES_ACTIVITY_QUERY,
  type TechSalesActivityVariables,
  type TechSalesActivityResponse,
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

interface ActivityDetailModalProps {
  activityId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ActivityDetailModal({
  activityId,
  isOpen,
  onClose,
}: ActivityDetailModalProps) {
  const { data, loading } = useQuery<
    TechSalesActivityResponse,
    TechSalesActivityVariables
  >(TECH_SALES_ACTIVITY_QUERY, {
    variables: { where: { id: activityId ?? "" } },
    skip: !isOpen || !activityId,
  });

  const activity = data?.techSalesActivity ?? null;

  if (!isOpen) return null;

  return (
    <ModalPortal>
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="activity-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/45 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      />
      <motion.div
        key="activity-detail-content"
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
              Detalle de actividad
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
            ) : !activity ? (
              <p className="text-sm text-dash-muted">
                No se encontró la actividad.
              </p>
            ) : (
              <>
                {activity.title?.trim() ? (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Título
                    </p>
                    <p className="text-sm text-dash-ink">
                      {activity.title}
                    </p>
                  </div>
                ) : null}
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Fecha y hora
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(activity.activityDate)}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Tipo
                  </p>
                  <p className="text-sm text-dash-ink">
                    {activity.type}
                  </p>
                </div>
                {activity.dueDate ? (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Fecha límite
                    </p>
                    <p className="text-sm text-dash-ink">
                      {formatDateShort(activity.dueDate)}
                    </p>
                  </div>
                ) : null}
                {activity.priority ? (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Prioridad
                    </p>
                    <p className="text-sm text-dash-ink">
                      {activity.priority}
                    </p>
                  </div>
                ) : null}
                {activity.assignedSeller ? (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Responsable
                    </p>
                    <p className="text-sm text-dash-ink">
                      {[activity.assignedSeller.name, activity.assignedSeller.lastName ?? ""]
                        .filter(Boolean)
                        .join(" ")}
                    </p>
                  </div>
                ) : null}
                {activity.businessLead && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Empresa
                    </p>
                    <p className="text-sm text-dash-ink">
                      {activity.businessLead.businessName}
                    </p>
                  </div>
                )}
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Resultado de la interacción
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap break-words">
                    {activity.result ?? "—"}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Comentarios
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap break-words">
                    {activity.comments ?? "—"}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Registrado
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(activity.createdAt)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
    </ModalPortal>
  );
}
