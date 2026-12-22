"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useMutation } from "@apollo/client";
import {
  TECH_FOLLOW_UP_TASKS_QUERY,
  TECH_FOLLOW_UP_TASKS_COUNT_QUERY,
  CREATE_TECH_FOLLOW_UP_TASK_MUTATION,
  UPDATE_TECH_FOLLOW_UP_TASK_MUTATION,
  type TechFollowUpTasksVariables,
  type TechFollowUpTasksResponse,
  type CreateTechFollowUpTaskVariables,
  type CreateTechFollowUpTaskMutation,
  type UpdateTechFollowUpTaskVariables,
  type UpdateTechFollowUpTaskMutation,
} from "kadesh/components/profile/sales/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { workspaceConnectPayload } from "kadesh/components/profile/sales/workspaces/workspace-connect";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import {
  FOLLOW_UP_TASK_STATUS,
  TASK_PRIORITY,
} from "kadesh/constants/constans";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import FollowUpDetailModal from "./FollowUpDetailModal";
import { ModalPortal } from "kadesh/components/shared";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_ROW_BUTTON_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_SECTION_LABEL_CLASS,
  MODAL_TABLE_HEAD_ROW_CLASS,
  MODAL_TABLE_WRAP_CLASS,
  MODAL_TH_CLASS,
  MODAL_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "./detailLeadStyles";

const FOLLOW_UP_STATUS_OPTIONS = Object.values(FOLLOW_UP_TASK_STATUS);
const TASK_PRIORITY_OPTIONS = Object.values(TASK_PRIORITY);


function formatDateForInput(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface RegisterFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  leadId: string;
  userId: string;
}

export default function RegisterFollowUpModal({
  isOpen,
  onClose,
  onSuccess,
  leadId,
  userId,
}: RegisterFollowUpModalProps) {
  const { currentWorkspaceId } = useWorkspaceContext();
  const [scheduledDate, setScheduledDate] = useState("");
  const [status, setStatus] = useState<string>(FOLLOW_UP_TASK_STATUS.PENDIENTE);
  const [priority, setPriority] = useState<string>(TASK_PRIORITY.MEDIA);
  const [notes, setNotes] = useState("");

  const tasksWhere: TechFollowUpTasksVariables["where"] = mergeWorkspaceFilter(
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

  const { data: tasksData, loading: tasksLoading } = useQuery<
    TechFollowUpTasksResponse,
    TechFollowUpTasksVariables
  >(TECH_FOLLOW_UP_TASKS_QUERY, {
    variables: { where: tasksWhere },
    skip: !isOpen || !leadId || !userId,
    fetchPolicy: "network-only",
  });

  const [createTask, { loading: creating }] = useMutation<
    CreateTechFollowUpTaskMutation,
    CreateTechFollowUpTaskVariables
  >(CREATE_TECH_FOLLOW_UP_TASK_MUTATION, {
    refetchQueries: [
      { query: TECH_FOLLOW_UP_TASKS_QUERY, variables: { where: tasksWhere } },
      { query: TECH_FOLLOW_UP_TASKS_COUNT_QUERY, variables: { where: tasksWhere } },
    ],
  });

  const [updateTask, { loading: updating }] = useMutation<
    UpdateTechFollowUpTaskMutation,
    UpdateTechFollowUpTaskVariables
  >(UPDATE_TECH_FOLLOW_UP_TASK_MUTATION, {
    refetchQueries: [
      { query: TECH_FOLLOW_UP_TASKS_QUERY, variables: { where: tasksWhere } },
      { query: TECH_FOLLOW_UP_TASKS_COUNT_QUERY, variables: { where: tasksWhere } },
    ],
  });

  const tasks = tasksData?.techFollowUpTasks ?? [];

  type TaskItem = (typeof tasks)[number];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const submitting = creating || updating;
  const isEditing = editingTask != null;

  useApplyOnKeyChange(isOpen, () => {
    if (isOpen) {
      setScheduledDate(formatDateForInput(new Date().toISOString()));
      setStatus(FOLLOW_UP_TASK_STATUS.PENDIENTE);
      setPriority(TASK_PRIORITY.MEDIA);
      setNotes("");
      setSelectedId(null);
      setEditingTask(null);
    }
  });

  const fillFormForEdit = (t: TaskItem) => {
    setEditingTask(t);
    setSelectedId(null);
    setScheduledDate(formatDateForInput(t.scheduledDate));
    setStatus(t.status);
    setPriority(t.priority);
    setNotes(t.notes ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId && !isEditing) {
      sileo.warning({
        title: "Debes iniciar sesión para programar un seguimiento",
      });
      return;
    }
    try {
      if (isEditing && editingTask) {
        await updateTask({
          variables: {
            where: { id: editingTask.id },
            data: {
              scheduledDate:
                scheduledDate || formatDateForInput(new Date().toISOString()),
              status: status || FOLLOW_UP_TASK_STATUS.PENDIENTE,
              priority: priority || TASK_PRIORITY.MEDIA,
              notes: notes.trim() || null,
            },
          },
        });
        sileo.success({ title: "Seguimiento actualizado" });
        setEditingTask(null);
        setScheduledDate(formatDateForInput(new Date().toISOString()));
        setStatus(FOLLOW_UP_TASK_STATUS.PENDIENTE);
        setPriority(TASK_PRIORITY.MEDIA);
        setNotes("");
      } else {
        await createTask({
          variables: {
            data: {
              scheduledDate:
                scheduledDate || formatDateForInput(new Date().toISOString()),
              status: status || FOLLOW_UP_TASK_STATUS.PENDIENTE,
              priority: priority || TASK_PRIORITY.MEDIA,
              notes: notes.trim() || undefined,
              businessLead: { connect: { id: leadId } },
              assignedSeller: { connect: { id: userId } },
              createdBy: { connect: { id: userId } },
              ...workspaceConnectPayload(currentWorkspaceId),
            },
          },
        });
        sileo.success({ title: "Seguimiento programado" });
        onSuccess?.();
      }
    } catch {
      sileo.error({
        title: isEditing
          ? "No se pudo actualizar el seguimiento"
          : "No se pudo programar el seguimiento",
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
                  Programar seguimiento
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
                  Seguimientos programados
                </p>
                {tasksLoading ? (
                  <div className="flex justify-center py-6">
                    <span className={`${SPINNER_CLASS} size-8`} />
                  </div>
                ) : tasks.length === 0 ? (
                  <p className="text-sm text-dash-muted py-4">
                    Aún no hay seguimientos para este lead.
                  </p>
                ) : (
                  <div className={MODAL_TABLE_WRAP_CLASS}>
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className={MODAL_TABLE_HEAD_ROW_CLASS}>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Fecha programada
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Estado
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Prioridad
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS} max-w-[140px]`}>
                            Notas
                          </th>
                          <th className={`text-right ${MODAL_TH_CLASS} w-[100px]`}>
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tasks.map((t) => (
                          <tr
                            key={t.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedId(t.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedId(t.id);
                              }
                            }}
                            className={`border-b border-dash-line hover:bg-dash-hover cursor-pointer transition-colors ${
                              editingTask?.id === t.id
                                ? "bg-[color-mix(in_srgb,#f7945e_9%,transparent)]"
                                : ""
                            }`}
                          >
                            <td className="px-3 py-2 text-dash-muted whitespace-nowrap">
                              {formatDateShort(t.scheduledDate)}
                            </td>
                            <td className="px-3 py-2 text-dash-ink">
                              {t.status}
                            </td>
                            <td className="px-3 py-2 text-dash-ink">
                              {t.priority}
                            </td>
                            <td
                              className="px-3 py-2 text-dash-muted max-w-[140px] truncate"
                              title={t.notes ?? undefined}
                            >
                              {t.notes ?? "—"}
                            </td>
                            <td
                              className="px-3 py-2 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => fillFormForEdit(t)}
                                className={MODAL_ROW_BUTTON_CLASS}
                              >
                                Editar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              <FollowUpDetailModal
                taskId={selectedId}
                isOpen={!!selectedId}
                onClose={() => setSelectedId(null)}
              />

              <div className="border-t border-dash-line pt-4">
                <p className={`${MODAL_SECTION_LABEL_CLASS} mb-3`}>
                  {isEditing ? "Editar seguimiento" : "Nueva programación"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pb-2">
                <div>
                  <label
                    htmlFor="followup-scheduledDate"
                    className={FORM_LABEL_CLASS}
                  >
                    Fecha programada <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <input
                    id="followup-scheduledDate"
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="followup-status"
                    className={FORM_LABEL_CLASS}
                  >
                    Estado
                  </label>
                  <select
                    id="followup-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {FOLLOW_UP_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="followup-priority"
                    className={FORM_LABEL_CLASS}
                  >
                    Prioridad
                  </label>
                  <select
                    id="followup-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {TASK_PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="followup-notes"
                    className={FORM_LABEL_CLASS}
                  >
                    Notas
                  </label>
                  <textarea
                    id="followup-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Notas del seguimiento..."
                    className={`${INPUT_CLASS} resize-y min-h-[80px]`}
                  />
                </div>

                <div className="flex flex-row justify-end gap-3 pt-2 flex-wrap">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className={MODAL_SECONDARY_CLASS}
                  >
                    Cancelar
                  </button>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(null);
                        setScheduledDate(formatDateForInput(new Date().toISOString()));
                        setStatus(FOLLOW_UP_TASK_STATUS.PENDIENTE);
                        setPriority(TASK_PRIORITY.MEDIA);
                        setNotes("");
                      }}
                      disabled={submitting}
                      className={MODAL_SECONDARY_CLASS}
                    >
                      Cancelar edición
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className={MODAL_PRIMARY_CLASS}
                  >
                    {submitting
                      ? "Guardando..."
                      : isEditing
                        ? "Guardar cambios"
                        : "Programar seguimiento"}
                  </button>
                </div>
              </form>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </ModalPortal>
  );
}
