"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useMutation } from "@apollo/client";
import {
  TECH_SALES_ACTIVITIES_QUERY,
  TECH_SALES_ACTIVITIES_COUNT_QUERY,
  CREATE_TECH_SALES_ACTIVITY_MUTATION,
  type TechSalesActivitiesVariables,
  type TechSalesActivitiesResponse,
  type CreateTechSalesActivityVariables,
  type CreateTechSalesActivityMutation,
} from "kadesh/components/profile/sales/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { workspaceConnectPayload } from "kadesh/components/profile/sales/workspaces/workspace-connect";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { SALES_ACTIVITY_TYPE, TASK_PRIORITY } from "kadesh/constants/constans";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import ActivityDetailModal from "./ActivityDetailModal";
import { ModalPortal } from "kadesh/components/shared";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_SECTION_LABEL_CLASS,
  MODAL_TABLE_HEAD_ROW_CLASS,
  MODAL_TABLE_WRAP_CLASS,
  MODAL_TH_CLASS,
  MODAL_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "./detailLeadStyles";

const ACTIVITY_TYPE_OPTIONS = Object.values(SALES_ACTIVITY_TYPE);

function formatDateTimeLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${h}:${min}`;
}

function dateTimeLocalToISO(value: string): string {
  if (!value) return new Date().toISOString();
  return new Date(value).toISOString();
}



interface RegisterActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  leadId: string;
  userId: string;
}

export default function RegisterActivityModal({
  isOpen,
  onClose,
  onSuccess,
  leadId,
  userId,
}: RegisterActivityModalProps) {
  const { currentWorkspaceId } = useWorkspaceContext();
  const [type, setType] = useState<string>(SALES_ACTIVITY_TYPE.LLAMADA);
  const [activityDate, setActivityDate] = useState("");
  const [result, setResult] = useState("");
  const [comments, setComments] = useState("");

  const activitiesWhere: TechSalesActivitiesVariables["where"] =
    mergeWorkspaceFilter(
      {
        AND: [
          {
            assignedSeller: { id: { equals: userId } },
            businessLead: { id: { equals: leadId } },
          },
        ],
      },
      currentWorkspaceId
    );

  const { data: activitiesData, loading: activitiesLoading } = useQuery<
    TechSalesActivitiesResponse,
    TechSalesActivitiesVariables
  >(TECH_SALES_ACTIVITIES_QUERY, {
    variables: { where: activitiesWhere },
    skip: !isOpen || !leadId || !userId,
    fetchPolicy: "network-only",
  });

  const [createActivity, { loading: submitting }] = useMutation<
    CreateTechSalesActivityMutation,
    CreateTechSalesActivityVariables
  >(CREATE_TECH_SALES_ACTIVITY_MUTATION, {
    refetchQueries: [
      { query: TECH_SALES_ACTIVITIES_QUERY, variables: { where: activitiesWhere } },
      { query: TECH_SALES_ACTIVITIES_COUNT_QUERY, variables: { where: activitiesWhere } },
    ],
  });

  const activities = activitiesData?.techSalesActivities ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);

  useApplyOnKeyChange(isOpen, () => {
    if (isOpen) {
      setType(SALES_ACTIVITY_TYPE.LLAMADA);
      setActivityDate(formatDateTimeLocal(new Date()));
      setResult("");
      setComments("");
      setSelectedId(null);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      sileo.warning({ title: "Debes iniciar sesión para registrar actividad" });
      return;
    }
    try {
      await createActivity({
        variables: {
          data: {
            title: type,
            dueDate: null,
            priority: TASK_PRIORITY.MEDIA,
            type,
            activityDate: dateTimeLocalToISO(activityDate),
            result: result.trim() || null,
            comments: comments.trim() || null,
            businessLead: { connect: { id: leadId } },
            assignedSeller: { connect: { id: userId } },
            createdBy: { connect: { id: userId } },
            ...workspaceConnectPayload(currentWorkspaceId),
          },
        },
      });
      sileo.success({ title: "Actividad registrada" });

      onSuccess?.();
    } catch {
      sileo.error({
        title: "No se pudo registrar la actividad",
        description: "Intenta de nuevo más tarde.",
      });
    }
  };

  return (
    <ModalPortal>
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/45 z-[80] flex items-center justify-center p-4"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className={`${MODAL_PANEL_CLASS} max-w-2xl max-h-[min(90vh,760px)]`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={MODAL_HEADER_CLASS}>
                <h3 className={`${MODAL_TITLE_CLASS} pr-4`}>
                  Registrar actividad
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className={MODAL_CLOSE_CLASS}
                  disabled={submitting}
                  aria-label="Cerrar"
                >
                  ×
                </button>
              </div>

              <div className="px-6 pb-6 pt-4 flex-1 overflow-y-auto min-h-0">
                <p className={`${MODAL_SECTION_LABEL_CLASS} mb-2`}>
                  Actividades registradas
                </p>
                {activitiesLoading ? (
                  <div className="flex justify-center py-6">
                    <span className={`${SPINNER_CLASS} size-8`} />
                  </div>
                ) : activities.length === 0 ? (
                  <p className="text-sm text-dash-muted py-4">
                    Aún no hay actividades para este lead.
                  </p>
                ) : (
                  <div className={MODAL_TABLE_WRAP_CLASS}>
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className={MODAL_TABLE_HEAD_ROW_CLASS}>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Fecha
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Tipo
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS} max-w-[120px]`}>
                            Resultado
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS} max-w-[140px]`}>
                            Comentarios
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {activities.map((a) => (
                          <tr
                            key={a.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedId(a.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedId(a.id);
                              }
                            }}
                            className="border-b border-dash-line hover:bg-dash-hover cursor-pointer transition-colors"
                          >
                            <td className="px-3 py-2 text-dash-muted whitespace-nowrap">
                              {formatDateShort(a.activityDate)}
                            </td>
                            <td className="px-3 py-2 text-dash-ink">
                              {a.type}
                            </td>
                            <td className="px-3 py-2 text-dash-muted max-w-[120px] truncate" title={a.result ?? undefined}>
                              {a.result ?? "—"}
                            </td>
                            <td className="px-3 py-2 text-dash-muted max-w-[140px] truncate" title={a.comments ?? undefined}>
                              {a.comments ?? "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              <div className="border-t border-dash-line pt-4">
                <p className={`${MODAL_SECTION_LABEL_CLASS} mb-3`}>
                  Nueva actividad
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pb-2">
                <div>
                  <label
                    htmlFor="activity-type"
                    className={FORM_LABEL_CLASS}
                  >
                    Tipo <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <select
                    id="activity-type"
                    required
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {ACTIVITY_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="activity-date"
                    className={FORM_LABEL_CLASS}
                  >
                    Fecha y hora <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <input
                    id="activity-date"
                    type="datetime-local"
                    required
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="activity-result"
                    className={FORM_LABEL_CLASS}
                  >
                    Resultado de la interacción <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <input
                    id="activity-result"
                    type="text"
                    value={result}
                    required
                    onChange={(e) => setResult(e.target.value)}
                    placeholder="Ej. Cliente interesado, pendiente de cotización"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="activity-comments"
                    className={FORM_LABEL_CLASS}
                  >
                    Comentarios <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <textarea
                    id="activity-comments"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={3}
                    required
                    placeholder="Notas adicionales..."
                    className={`${INPUT_CLASS} resize-y min-h-[80px]`}
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className={MODAL_SECONDARY_CLASS}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={MODAL_PRIMARY_CLASS}
                  >
                    {submitting ? "Guardando..." : "Registrar"}
                  </button>
                </div>
              </form>
              </div>

              <ActivityDetailModal
                activityId={selectedId}
                isOpen={!!selectedId}
                onClose={() => setSelectedId(null)}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </ModalPortal>
  );
}
