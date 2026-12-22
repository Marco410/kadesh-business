"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import Link from "next/link";
import {
  TECH_TASKS_QUERY,
  UPDATE_TECH_TASK_MUTATION,
  type TechTasksResponse,
  type TechTasksVariables,
  type UpdateTechTaskMutation,
  type UpdateTechTaskVariables,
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
import { TASK_PRIORITY } from "kadesh/constants/constans";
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

const TASK_PRIORITY_OPTIONS = Object.values(TASK_PRIORITY);

function formatDateForInput(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dateInputToIso(dateStr: string): string {
  if (!dateStr) return new Date().toISOString();
  return new Date(`${dateStr}T12:00:00`).toISOString();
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

type TechTaskRow = TechTasksResponse["techTasks"][number];

export interface EditWorkspaceTechTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  task: TechTaskRow | null;
  crmStatuses: SaasWorkspaceCrmStatus[];
  defaultCrmStatusId: string | null;
  canReassignAssignee?: boolean;
}

export default function EditWorkspaceTechTaskModal({
  isOpen,
  onClose,
  workspaceId,
  task,
  crmStatuses,
  defaultCrmStatusId,
  canReassignAssignee = false,
}: EditWorkspaceTechTaskModalProps) {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("");
  const [result, setResult] = useState("");
  const [comments, setComments] = useState("");
  const [statusCrmId, setStatusCrmId] = useState("");
  const [hiddenInWorkspace, setHiddenInWorkspace] = useState(false);
  const [responsibleUserId, setResponsibleUserId] = useState("");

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
    const resp = task?.responsible;
    if (resp && !opts.some((o) => o.id === resp.id)) {
      const label = [resp.name, resp.lastName ?? ""].filter(Boolean).join(" ").trim();
      opts.unshift({ id: resp.id, label: label || resp.id });
    }
    return opts;
  }, [wsDetail?.saasWorkspace?.members, task?.responsible]);

  useApplyOnKeyChange(
    [
      isOpen,
      task?.id,
      task?.title,
      task?.startDate,
      task?.dueDate,
      task?.priority,
      task?.result,
      task?.comments,
      task?.statusCrm?.id,
      task?.hiddenInWorkspace,
      task?.responsible?.id,
      defaultCrmStatusId,
      crmStatuses[0]?.id,
    ].join("\0"),
    () => {
      if (!isOpen || !task) return;
      setTitle(task.title ?? "");
      setStartDate(formatDateForInput(task.startDate));
      setDueDate(task.dueDate ? formatDateForInput(task.dueDate) : "");
      setPriority(task.priority);
      setResult(task.result ?? "");
      setComments(task.comments ?? "");
      setStatusCrmId(task.statusCrm?.id ?? defaultCrmStatusId ?? crmStatuses[0]?.id ?? "");
      setHiddenInWorkspace(task.hiddenInWorkspace === true);
      setResponsibleUserId(task.responsible?.id ?? "");
    },
  );

  const boardWhere: TechTasksVariables["where"] = mergeWorkspaceFilter({}, workspaceId);

  const [updateTask, { loading }] = useMutation<
    UpdateTechTaskMutation,
    UpdateTechTaskVariables
  >(UPDATE_TECH_TASK_MUTATION, {
    refetchQueries: [{ query: TECH_TASKS_QUERY, variables: { where: boardWhere } }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      sileo.success({ title: "Tarea actualizada" });
      onClose();
    },
    onError: (err) =>
      sileo.error({ title: friendlyErrorText(err, "No se pudo actualizar la tarea") }),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    if (canReassignAssignee && !responsibleUserId.trim()) {
      sileo.warning({ title: "Selecciona un responsable" });
      return;
    }
    const statusPayload =
      statusCrmId.trim() !== ""
        ? { statusCrm: { connect: { id: statusCrmId.trim() } } }
        : {};
    const assignPayload =
      canReassignAssignee && responsibleUserId.trim()
        ? { responsible: { connect: { id: responsibleUserId.trim() } } }
        : {};
    updateTask({
      variables: {
        where: { id: task.id },
        data: {
          title: title.trim() || null,
          startDate: dateInputToIso(startDate),
          dueDate: dueDate.trim() !== "" ? dateInputToIso(dueDate) : null,
          priority: priority || TASK_PRIORITY.MEDIA,
          result: result.trim(),
          comments: comments.trim(),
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
        key="ewt-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="ewt-dialog"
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
          aria-labelledby="edit-ws-tech-task-title"
        >
          <div className={WS_MODAL_HEADER_CLASS}>
            <h2
              id="edit-ws-tech-task-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Editar tarea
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

            <div>
              <label className={WS_LABEL_CLASS}>
                Título <RequiredFieldMark />
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className={inputClassName}
              />
            </div>

            {canReassignAssignee ? (
              <Autocomplete
                id="edit-ws-tech-task-responsible"
                label="Responsable"
                value={responsibleUserId}
                options={memberOptions}
                onSelect={(option) => setResponsibleUserId(option?.id ?? "")}
                placeholder="Buscar miembro del workspace"
                required
                loading={wsMembersLoading}
              />
            ) : (
              <div>
                <label className={WS_LABEL_CLASS}>
                  Responsable
                </label>
                <div
                  className={`${inputClassName} text-dash-muted`}
                  aria-readonly
                >
                  {task.responsible
                    ? [task.responsible.name, task.responsible.lastName ?? ""]
                        .filter(Boolean)
                        .join(" ")
                        .trim() || "—"
                    : "Sin asignar"}
                </div>
                <p className="mt-1 text-xs text-dash-muted">
                  Solo un administrador de empresa puede cambiar al responsable.
                </p>
              </div>
            )}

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={WS_LABEL_CLASS}>
                  Fecha de la tarea <RequiredFieldMark />
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputClassName}
                  required
                />
              </div>
              <div>
                <label className={WS_LABEL_CLASS}>
                  Fecha límite
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Resultado o cierre
              </label>
              <input
                value={result}
                onChange={(e) => setResult(e.target.value)}
                className={inputClassName}
                placeholder="Opcional"
              />
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Comentarios
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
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
