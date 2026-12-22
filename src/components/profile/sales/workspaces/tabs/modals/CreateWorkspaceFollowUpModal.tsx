"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { ClientLeadAutocomplete, RequiredFieldMark } from "kadesh/components/shared";
import {
  CREATE_TECH_FOLLOW_UP_TASK_MUTATION,
  TECH_FOLLOW_UP_TASKS_QUERY,
  type CreateTechFollowUpTaskMutation,
  type CreateTechFollowUpTaskVariables,
  type TechFollowUpTasksVariables,
} from "kadesh/components/profile/sales/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { workspaceConnectPayload } from "kadesh/components/profile/sales/workspaces/workspace-connect";
import { FOLLOW_UP_TASK_STATUS, TASK_PRIORITY } from "kadesh/constants/constans";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  WS_BACKDROP_CLASS,
  WS_INPUT_CLASS,
  WS_LABEL_CLASS,
  WS_MODAL_DESCRIPTION_CLASS,
  WS_MODAL_FOOTER_CLASS,
  WS_MODAL_FORM_CLASS,
  WS_MODAL_HEADER_CLASS,
  WS_MODAL_PANEL_CLASS,
  WS_MODAL_POSITION_CLASS,
  WS_MODAL_TITLE_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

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

const inputClassName = WS_INPUT_CLASS;

export interface CreateWorkspaceFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  userId: string;
  defaultStatusCrmId?: string | null;
}

export default function CreateWorkspaceFollowUpModal({
  isOpen,
  onClose,
  workspaceId,
  userId,
  defaultStatusCrmId,
}: CreateWorkspaceFollowUpModalProps) {
  const [leadId, setLeadId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [status, setStatus] = useState<string>(FOLLOW_UP_TASK_STATUS.PENDIENTE);
  const [priority, setPriority] = useState<string>(TASK_PRIORITY.MEDIA);
  const [notes, setNotes] = useState("");

  useApplyOnKeyChange(isOpen, () => {
    if (!isOpen) return;
    setLeadId("");
    setScheduledDate(formatDateForInput(new Date().toISOString()));
    setStatus(FOLLOW_UP_TASK_STATUS.PENDIENTE);
    setPriority(TASK_PRIORITY.MEDIA);
    setNotes("");
  });

  const boardWhere: TechFollowUpTasksVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );

  const [createTask, { loading }] = useMutation<
    CreateTechFollowUpTaskMutation,
    CreateTechFollowUpTaskVariables
  >(CREATE_TECH_FOLLOW_UP_TASK_MUTATION, {
    refetchQueries: [{ query: TECH_FOLLOW_UP_TASKS_QUERY, variables: { where: boardWhere } }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      sileo.success({ title: "Seguimiento programado" });
      onClose();
    },
    onError: (err) =>
      sileo.error({ title: friendlyErrorText(err, "No se pudo programar el seguimiento") }),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadId.trim()) {
      sileo.warning({ title: "Selecciona un lead" });
      return;
    }
    const statusCrmConnect =
      defaultStatusCrmId != null && defaultStatusCrmId !== ""
        ? { statusCrm: { connect: { id: defaultStatusCrmId } } }
        : {};

    createTask({
      variables: {
        data: {
          scheduledDate:
            scheduledDate || formatDateForInput(new Date().toISOString()),
          status: status || FOLLOW_UP_TASK_STATUS.PENDIENTE,
          priority: priority || TASK_PRIORITY.MEDIA,
          notes: notes.trim() || null,
          businessLead: { connect: { id: leadId.trim() } },
          assignedSeller: { connect: { id: userId } },
          createdBy: { connect: { id: userId } },
          ...workspaceConnectPayload(workspaceId),
          ...statusCrmConnect,
        },
      },
    });
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="cwf-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="cwf-dialog"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`${WS_MODAL_POSITION_CLASS} z-[125]`}
      >
        <div
          className={`${WS_MODAL_PANEL_CLASS} sm:max-w-lg`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-ws-followup-title"
        >
          <div className={WS_MODAL_HEADER_CLASS}>
            <h2
              id="create-ws-followup-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Programar seguimiento
            </h2>
            <p className={WS_MODAL_DESCRIPTION_CLASS}>
              Se registrará dentro del workspace actual.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={WS_MODAL_FORM_CLASS}>
            <ClientLeadAutocomplete
              id="ws-followup-lead"
              label="Cliente"
              userId={userId}
              enabled={isOpen}
              selectedLeadId={leadId || null}
              onSelectedLeadIdChange={(id) => setLeadId(id ?? "")}
              placeholder="Buscar cliente por nombre"
              required
            />

            <div>
              <label className={WS_LABEL_CLASS}>
                Fecha programada <RequiredFieldMark />
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={WS_LABEL_CLASS}>
                  Estado <RequiredFieldMark />
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClassName}
                  required
                >
                  {FOLLOW_UP_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={WS_LABEL_CLASS}>
                  Prioridad <RequiredFieldMark />
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className={inputClassName}
                  required
                >
                  {TASK_PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Notas <RequiredFieldMark />
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClassName}
                rows={3}
                placeholder="Notas del seguimiento…"
                required
                minLength={1}
              />
            </div>

            <div className={WS_MODAL_FOOTER_CLASS}>
              <button
                type="button"
                onClick={onClose}
                className={MODAL_SECONDARY_CLASS}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className={MODAL_PRIMARY_CLASS}
              >
                {loading ? "Guardando…" : "Programar"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

