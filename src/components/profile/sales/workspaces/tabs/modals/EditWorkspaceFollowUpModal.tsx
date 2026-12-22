"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import Link from "next/link";
import {
  TECH_FOLLOW_UP_TASKS_QUERY,
  UPDATE_TECH_FOLLOW_UP_TASK_MUTATION,
  type TechFollowUpTasksResponse,
  type TechFollowUpTasksVariables,
  type UpdateTechFollowUpTaskMutation,
  type UpdateTechFollowUpTaskVariables,
} from "kadesh/components/profile/sales/queries";
import {
  SAAS_WORKSPACE_DETAIL_QUERY,
  type SaasWorkspaceCrmStatus,
  type SaasWorkspaceDetailResponse,
  type SaasWorkspaceDetailVariables,
} from "kadesh/components/profile/sales/workspaces/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { Autocomplete, RequiredFieldMark, type AutocompleteOption } from "kadesh/components/shared";
import HiddenInWorkspaceSwitch from "./HiddenInWorkspaceSwitch";
import { Routes } from "kadesh/core/routes";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { FOLLOW_UP_TASK_STATUS, TASK_PRIORITY } from "kadesh/constants/constans";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  WS_BACKDROP_CLASS,
  WS_INPUT_CLASS,
  WS_LABEL_CLASS,
  WS_MODAL_FOOTER_CLASS,
  WS_MODAL_FORM_CLASS,
  WS_MODAL_HEADER_CLASS,
  WS_MODAL_LINK_CLASS,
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

function memberDisplayName(m: {
  name: string;
  lastName: string | null;
  email: string | null;
}): string {
  const full = [m.name, m.lastName ?? ""].filter(Boolean).join(" ").trim();
  return m.email ? `${full} (${m.email})` : full;
}

type TaskRow = TechFollowUpTasksResponse["techFollowUpTasks"][number];

export interface EditWorkspaceFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  task: TaskRow | null;
  crmStatuses: SaasWorkspaceCrmStatus[];
  defaultCrmStatusId: string | null;
  canReassignAssignee?: boolean;
}

export default function EditWorkspaceFollowUpModal({
  isOpen,
  onClose,
  workspaceId,
  task,
  crmStatuses,
  defaultCrmStatusId,
  canReassignAssignee = false,
}: EditWorkspaceFollowUpModalProps) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [notes, setNotes] = useState("");
  const [statusCrmId, setStatusCrmId] = useState("");
  const [hiddenInWorkspace, setHiddenInWorkspace] = useState(false);
  const [assignedSellerId, setAssignedSellerId] = useState("");

  const { data: wsDetail, loading: wsMembersLoading } = useQuery<
    SaasWorkspaceDetailResponse,
    SaasWorkspaceDetailVariables
  >(SAAS_WORKSPACE_DETAIL_QUERY, {
    variables: { where: { id: workspaceId } },
    skip: !isOpen || !workspaceId,
    fetchPolicy: "cache-and-network",
  });

  const memberOptions = useMemo<AutocompleteOption[]>(() => {
    const members = wsDetail?.saasWorkspace?.members ?? [];
    const opts = members.map((m) => ({
      id: m.id,
      label: memberDisplayName(m),
    }));
    const seller = task?.assignedSeller;
    if (seller && !opts.some((o) => o.id === seller.id)) {
      const label = [seller.name, seller.lastName ?? ""].filter(Boolean).join(" ").trim();
      opts.unshift({ id: seller.id, label: label || seller.id });
    }
    return opts;
  }, [wsDetail?.saasWorkspace?.members, task?.assignedSeller]);

  useApplyOnKeyChange(
    [
      isOpen,
      task?.id,
      task?.scheduledDate,
      task?.status,
      task?.priority,
      task?.notes,
      task?.statusCrm?.id,
      task?.hiddenInWorkspace,
      task?.assignedSeller?.id,
      defaultCrmStatusId,
      crmStatuses[0]?.id,
    ].join("\0"),
    () => {
      if (!isOpen || !task) return;
      setScheduledDate(formatDateForInput(task.scheduledDate));
      setStatus(task.status);
      setPriority(task.priority);
      setNotes(task.notes ?? "");
      setStatusCrmId(task.statusCrm?.id ?? defaultCrmStatusId ?? crmStatuses[0]?.id ?? "");
      setHiddenInWorkspace(task.hiddenInWorkspace === true);
      setAssignedSellerId(task.assignedSeller?.id ?? "");
    },
  );

  const boardWhere: TechFollowUpTasksVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );

  const [updateTask, { loading }] = useMutation<
    UpdateTechFollowUpTaskMutation,
    UpdateTechFollowUpTaskVariables
  >(UPDATE_TECH_FOLLOW_UP_TASK_MUTATION, {
    refetchQueries: [{ query: TECH_FOLLOW_UP_TASKS_QUERY, variables: { where: boardWhere } }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      sileo.success({ title: "Seguimiento actualizado" });
      onClose();
    },
    onError: (err) =>
      sileo.error({ title: friendlyErrorText(err, "No se pudo actualizar el seguimiento") }),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    if (canReassignAssignee && !assignedSellerId.trim()) {
      sileo.warning({ title: "Selecciona un vendedor asignado" });
      return;
    }
    const statusPayload =
      statusCrmId.trim() !== ""
        ? { statusCrm: { connect: { id: statusCrmId.trim() } } }
        : {};
    const assignPayload =
      canReassignAssignee && assignedSellerId.trim()
        ? { assignedSeller: { connect: { id: assignedSellerId.trim() } } }
        : {};
    updateTask({
      variables: {
        where: { id: task.id },
        data: {
          scheduledDate: scheduledDate || formatDateForInput(new Date().toISOString()),
          status: status || FOLLOW_UP_TASK_STATUS.PENDIENTE,
          priority: priority || TASK_PRIORITY.MEDIA,
          notes: notes.trim() || null,
          hiddenInWorkspace,
          ...assignPayload,
          ...statusPayload,
        },
      },
    });
  }

  if (!isOpen || !task) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="ewf-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="ewf-dialog"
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
          aria-labelledby="edit-ws-followup-title"
        >
          <div className={WS_MODAL_HEADER_CLASS}>
            <h2
              id="edit-ws-followup-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Editar seguimiento
            </h2>
            {task.businessLead && (
              <Link
                href={Routes.panelLead(task.businessLead.id)}
                className={WS_MODAL_LINK_CLASS}
              >
                Ir al lead: {task.businessLead.businessName}
              </Link>
            )}
          </div>

          <form onSubmit={handleSubmit} className={WS_MODAL_FORM_CLASS}>
            <div>
              <label className={WS_LABEL_CLASS}>
                Estado CRM <RequiredFieldMark />
              </label>
              <select
                value={statusCrmId}
                onChange={(e) => setStatusCrmId(e.target.value)}
                className={inputClassName}
                required
              >
                {crmStatuses.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {canReassignAssignee ? (
              <Autocomplete
                id="edit-ws-followup-assigned"
                label="Vendedor asignado"
                value={assignedSellerId}
                options={memberOptions}
                onSelect={(option) => setAssignedSellerId(option?.id ?? "")}
                placeholder="Buscar miembro del workspace"
                required
                loading={wsMembersLoading}
              />
            ) : (
              <div>
                <label className={WS_LABEL_CLASS}>
                  Vendedor asignado
                </label>
                <div
                  className={`${inputClassName} text-dash-muted`}
                  aria-readonly
                >
                  {task.assignedSeller
                    ? [task.assignedSeller.name, task.assignedSeller.lastName ?? ""]
                        .filter(Boolean)
                        .join(" ")
                        .trim() || "—"
                    : "Sin asignar"}
                </div>
                <p className="mt-1 text-xs text-dash-muted">
                  Solo un administrador de empresa puede cambiar al vendedor asignado.
                </p>
              </div>
            )}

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
                  Estado (legado)
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClassName}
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
                  Prioridad
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className={inputClassName}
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
                Notas
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClassName}
                rows={3}
              />
            </div>

            <HiddenInWorkspaceSwitch
              checked={hiddenInWorkspace}
              onCheckedChange={setHiddenInWorkspace}
              disabled={loading}
            />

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
                {loading ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
