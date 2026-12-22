"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Delete02Icon, DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { ConfirmModal, PaletteColorPicker } from "kadesh/components/shared";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import {
  CREATE_SAAS_WORKSPACE_CRM_STATUS_MUTATION,
  DELETE_SAAS_WORKSPACE_CRM_STATUS_MUTATION,
  SAAS_WORKSPACE_DETAIL_QUERY,
  SAAS_WORKSPACES_QUERY,
  UPDATE_SAAS_WORKSPACE_CRM_STATUS_MUTATION,
  UPDATE_SAAS_WORKSPACE_MUTATION,
  type CreateSaasWorkspaceCrmStatusMutation,
  type CreateSaasWorkspaceCrmStatusVariables,
  type DeleteSaasWorkspaceCrmStatusMutation,
  type DeleteSaasWorkspaceCrmStatusVariables,
  type SaasWorkspaceCrmStatus,
  type SaasWorkspaceDetailResponse,
  type SaasWorkspaceDetailVariables,
  type SaasWorkspacesResponse,
  type UpdateSaasWorkspaceCrmStatusMutation,
  type UpdateSaasWorkspaceCrmStatusVariables,
  type UpdateSaasWorkspaceMutation,
  type UpdateSaasWorkspaceVariables,
} from "kadesh/components/profile/sales/workspaces/queries";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  SPINNER_CLASS,
  WS_BACKDROP_CLASS,
  WS_CHECKBOX_CLASS,
  WS_GROUP_CLASS,
  WS_GROUP_TITLE_CLASS,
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

const inputClassName = WS_INPUT_CLASS;

type StatusRow = Pick<
  SaasWorkspaceCrmStatus,
  "id" | "name" | "color" | "order" | "key" | "isDefault"
>;

function normalizeHexForPicker(raw: string): string {
  let s = raw.trim();
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#([0-9a-fA-F]{3})$/.test(s)) {
    const [, short] = s.match(/^#([0-9a-fA-F]{3})$/) ?? [];
    if (short && short.length === 3) {
      const [r, g, b] = short.split("");
      s = `#${r}${r}${g}${g}${b}${b}`;
    }
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(s)) return "#6B7280";
  return s.toLowerCase();
}

/** Clave interna tipo `CUSTOM_MI_ESTADO` a partir del nombre visible (ASCII, mayúsculas). */
function nameToCustomCrmKey(displayName: string): string {
  const n = displayName.normalize("NFD").replace(/\p{M}/gu, "");
  const slug = n
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  const base = slug.length > 0 ? slug : "ESTADO";
  return `CUSTOM_${base}`;
}

function uniqueCrmKeyAmongRows(baseKey: string, rows: StatusRow[]): string {
  const keys = new Set(rows.map((r) => r.key));
  if (!keys.has(baseKey)) return baseKey;
  return `${baseKey}_${Date.now()}`;
}

/** Reordena quitando `fromId` e insertándolo antes o después de la fila `toId` (sin `fromId` en el array). */
function reorderStatusDropAt(
  rows: StatusRow[],
  fromId: string,
  toId: string,
  insertBefore: boolean
): StatusRow[] {
  if (fromId === toId) return rows;
  const fromIdx = rows.findIndex((r) => r.id === fromId);
  const toIdx = rows.findIndex((r) => r.id === toId);
  if (fromIdx === -1 || toIdx === -1) return rows;
  const dragged = rows[fromIdx]!;
  const rest = rows.filter((r) => r.id !== fromId);
  const toIdxInRest = rest.findIndex((r) => r.id === toId);
  if (toIdxInRest === -1) return rows;
  const insertAt = insertBefore ? toIdxInRest : toIdxInRest + 1;
  rest.splice(insertAt, 0, dragged);
  return rest.map((r, i) => ({ ...r, order: i + 1 }));
}

const CRM_STATUS_DND_MIME = "application/x-kadesh-saas-crm-status-id";

export interface EditWorkspaceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string | null;
}

export default function EditWorkspaceSettingsModal({
  isOpen,
  onClose,
  workspaceId,
}: EditWorkspaceSettingsModalProps) {
  const [name, setName] = useState("");
  const [showTasks, setShowTasks] = useState(true);
  const [showActivities, setShowActivities] = useState(true);
  const [showProposals, setShowProposals] = useState(true);
  const [showFollowUpTasks, setShowFollowUpTasks] = useState(true);
  const [statusRows, setStatusRows] = useState<StatusRow[]>([]);
  const [addStatusModalOpen, setAddStatusModalOpen] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusColor, setNewStatusColor] = useState("#6b7280");
  const [deletingStatusId, setDeletingStatusId] = useState<string | null>(null);
  const [statusPendingDelete, setStatusPendingDelete] = useState<StatusRow | null>(null);
  const [draggingReorderId, setDraggingReorderId] = useState<string | null>(null);
  const [reorderHoverRowId, setReorderHoverRowId] = useState<string | null>(null);
  const [reorderInsertBefore, setReorderInsertBefore] = useState<boolean | null>(null);
  const [reorderSaving, setReorderSaving] = useState(false);

  const reorderDropHintRef = useRef<{ hoverId: string | null; insertBefore: boolean }>({
    hoverId: null,
    insertBefore: true,
  });

  const statusRowsRef = useRef(statusRows);
  useLayoutEffect(() => {
    statusRowsRef.current = statusRows;
  }, [statusRows]);

  const { data: wsData, loading: wsLoading, refetch: refetchWorkspaceDetail } = useQuery<
    SaasWorkspaceDetailResponse,
    SaasWorkspaceDetailVariables
  >(SAAS_WORKSPACE_DETAIL_QUERY, {
    variables: { where: { id: workspaceId ?? "" } },
    skip: !isOpen || !workspaceId,
    fetchPolicy: "network-only",
  });

  const { refetch: refetchWorkspacesList } = useQuery<SaasWorkspacesResponse>(
    SAAS_WORKSPACES_QUERY,
    { skip: true }
  );

  const { refetchWorkspaceBoardData } = useWorkspaceContext();

  const ws = wsData?.saasWorkspace ?? null;

  const reorderLiveMessage = useMemo(() => {
    if (!draggingReorderId) return "";
    if (!reorderHoverRowId || reorderInsertBefore == null) {
      return "Suelta sobre una fila para elegir la posición.";
    }
    const target = statusRows.find((r) => r.id === reorderHoverRowId);
    const label = target?.name?.trim() || target?.key || "esta fila";
    return reorderInsertBefore
      ? `Se colocará antes de «${label}».`
      : `Se colocará después de «${label}».`;
  }, [
    draggingReorderId,
    reorderHoverRowId,
    reorderInsertBefore,
    statusRows,
  ]);

  const workspaceFormKey = [
    isOpen,
    workspaceId,
    ws?.id,
    ws?.name,
    ws?.showTasks,
    ws?.showActivities,
    ws?.showProposals,
    ws?.showFollowUpTasks,
    (ws?.crmStatuses ?? [])
      .map((status) =>
        [
          status.id,
          status.name,
          status.color,
          status.order,
          status.key,
          status.isArchived,
          status.isDefault,
        ].join(":"),
      )
      .join(","),
  ].join("\0");

  useApplyOnKeyChange(workspaceFormKey, () => {
    if (!isOpen || !workspaceId || !ws) return;
    setName(ws.name ?? "");
    setShowTasks(ws.showTasks ?? true);
    setShowActivities(ws.showActivities ?? true);
    setShowProposals(ws.showProposals ?? true);
    setShowFollowUpTasks(ws.showFollowUpTasks ?? true);
    const rows = (ws.crmStatuses ?? [])
      .filter((s) => !s.isArchived)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        id: s.id,
        name: s.name,
        color: normalizeHexForPicker(s.color),
        order: s.order,
        key: s.key,
        isDefault: Boolean(s.isDefault),
      }));
    setStatusRows(rows);
  });

  useApplyOnKeyChange(isOpen, () => {
    if (isOpen) return;
    setAddStatusModalOpen(false);
    setNewStatusName("");
    setNewStatusColor("#6b7280");
    setStatusPendingDelete(null);
    setDraggingReorderId(null);
    setReorderHoverRowId(null);
    setReorderInsertBefore(null);
  });

  useApplyOnKeyChange(draggingReorderId, () => {
    if (draggingReorderId) return;
    setReorderHoverRowId(null);
    setReorderInsertBefore(null);
  });

  useEffect(() => {
    if (!draggingReorderId) {
      reorderDropHintRef.current = { hoverId: null, insertBefore: true };
    }
  }, [draggingReorderId]);

  const [updateWorkspace, { loading: savingWorkspace }] = useMutation<
    UpdateSaasWorkspaceMutation,
    UpdateSaasWorkspaceVariables
  >(UPDATE_SAAS_WORKSPACE_MUTATION);

  const [updateCrmStatus, { loading: savingCrm }] = useMutation<
    UpdateSaasWorkspaceCrmStatusMutation,
    UpdateSaasWorkspaceCrmStatusVariables
  >(UPDATE_SAAS_WORKSPACE_CRM_STATUS_MUTATION);

  const [createCrmStatus, { loading: creatingCrmStatus }] = useMutation<
    CreateSaasWorkspaceCrmStatusMutation,
    CreateSaasWorkspaceCrmStatusVariables
  >(CREATE_SAAS_WORKSPACE_CRM_STATUS_MUTATION);

  const [deleteCrmStatus] = useMutation<
    DeleteSaasWorkspaceCrmStatusMutation,
    DeleteSaasWorkspaceCrmStatusVariables
  >(DELETE_SAAS_WORKSPACE_CRM_STATUS_MUTATION);

  const saving = savingWorkspace || savingCrm;
  const isDeletingStatus = deletingStatusId !== null;

  const persistCrmStatusOrders = useCallback(
    async (rows: StatusRow[]) => {
      if (!workspaceId) return;
      setReorderSaving(true);
      try {
        await Promise.all(
          rows.map((r) =>
            updateCrmStatus({
              variables: {
                where: { id: r.id },
                data: {
                  name: r.name.trim() || r.name,
                  color: normalizeHexForPicker(r.color),
                  order: r.order,
                },
              },
            })
          )
        );
        await Promise.all([refetchWorkspaceDetail(), refetchWorkspaceBoardData()]);
      } catch (err: unknown) {
        const msg =
          friendlyErrorText(err, "No se pudo guardar el orden de los estados");
        sileo.error({ title: msg });
        await refetchWorkspaceDetail();
      } finally {
        setReorderSaving(false);
      }
    },
    [
      workspaceId,
      updateCrmStatus,
      refetchWorkspaceDetail,
      refetchWorkspaceBoardData,
    ]
  );

  function handleReorderDrop(fromId: string, toId: string, insertBefore: boolean) {
    if (fromId === toId) return;
    const prev = statusRowsRef.current;
    const reordered = reorderStatusDropAt(prev, fromId, toId, insertBefore);
    if (reordered === prev) return;
    setStatusRows(reordered);
    statusRowsRef.current = reordered;
    void persistCrmStatusOrders(reordered);
  }

  function updateStatusRow(id: string, patch: Partial<Pick<StatusRow, "name" | "color">>) {
    setStatusRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId) return;
    const trimmed = name.trim();
    if (!trimmed) {
      sileo.warning({ title: "Escribe un nombre para el espacio" });
      return;
    }

    try {
      await updateWorkspace({
        variables: {
          where: { id: workspaceId },
          data: {
            name: trimmed,
            showTasks,
            showActivities,
            showProposals,
            showFollowUpTasks,
          },
        },
      });

      await Promise.all(
        statusRows.map((r) =>
          updateCrmStatus({
            variables: {
              where: { id: r.id },
              data: {
                name: r.name.trim() || r.name,
                color: normalizeHexForPicker(r.color),
                order: r.order,
              },
            },
          })
        )
      );

      await Promise.all([
        refetchWorkspacesList(),
        refetchWorkspaceDetail(),
      ]);

      sileo.success({ title: "Espacio actualizado" });
      onClose();
    } catch (err: unknown) {
      const msg =
        friendlyErrorText(err, "No se pudo guardar el espacio de trabajo");
      sileo.error({ title: msg });
    }
  }

  function openDeleteStatusConfirm(row: StatusRow) {
    if (row.isDefault) {
      sileo.warning({ title: "No se puede eliminar el estado por defecto del espacio" });
      return;
    }
    setStatusPendingDelete(row);
  }

  function closeDeleteStatusConfirm() {
    if (deletingStatusId !== null) return;
    setStatusPendingDelete(null);
  }

  async function handleConfirmDeleteStatus() {
    const row = statusPendingDelete;
    if (!row || !workspaceId) return;

    setDeletingStatusId(row.id);
    try {
      const res = await deleteCrmStatus({
        variables: { where: { id: row.id } },
      });
      if (!res.data?.deleteSaasWorkspaceCrmStatus?.id) {
        sileo.error({ title: "No se pudo eliminar el estado" });
        return;
      }
      await Promise.all([
        refetchWorkspacesList(),
        refetchWorkspaceDetail(),
        refetchWorkspaceBoardData(),
      ]);
      sileo.success({ title: "Estado eliminado" });
      setStatusPendingDelete(null);
    } catch (err: unknown) {
      const msg =
        friendlyErrorText(err, "No se pudo eliminar el estado CRM");
      sileo.error({ title: msg });
    } finally {
      setDeletingStatusId(null);
    }
  }

  const deleteStatusConfirmMessage =
    statusPendingDelete == null
      ? ""
      : `¿Eliminar el estado «${
          statusPendingDelete.name.trim() || statusPendingDelete.key
        }»? Si lo eliminas, las tareas, seguimientos y propuestas que estén en este estado pasarán automáticamente a «${
          statusRows.find((r) => r.isDefault)?.name?.trim() || "el estado por defecto"
        }».`;

  function openAddStatusModal() {
    setNewStatusName("");
    setNewStatusColor("#6b7280");
    setAddStatusModalOpen(true);
  }

  function closeAddStatusModal() {
    setAddStatusModalOpen(false);
  }

  const previewNewStatusKey =
    newStatusName.trim().length > 0 ? nameToCustomCrmKey(newStatusName.trim()) : "";

  async function handleConfirmAddCrmStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId) return;
    const trimmed = newStatusName.trim();
    if (!trimmed) {
      sileo.warning({ title: "Escribe un nombre para el estado" });
      return;
    }
    const maxOrder =
      statusRows.length === 0 ? 0 : Math.max(...statusRows.map((r) => r.order));
    const nextOrder = maxOrder + 1;
    const baseKey = nameToCustomCrmKey(trimmed);
    const key = uniqueCrmKeyAmongRows(baseKey, statusRows);
    const color = normalizeHexForPicker(newStatusColor);
    try {
      await createCrmStatus({
        variables: {
          data: {
            name: trimmed,
            color,
            key,
            order: nextOrder,
            isDefault: false,
            workspace: { connect: { id: workspaceId } },
          },
        },
      });
      await Promise.all([refetchWorkspacesList(), refetchWorkspaceDetail()]);
      sileo.success({ title: "Estado CRM añadido" });
      closeAddStatusModal();
    } catch (err: unknown) {
      const msg =
        friendlyErrorText(err, "No se pudo crear el estado CRM");
      sileo.error({ title: msg });
    }
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="ews-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="ews-dialog"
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
          aria-labelledby="edit-workspace-settings-title"
        >
          <div className={`sticky top-0 z-10 bg-dash-surface ${WS_MODAL_HEADER_CLASS}`}>
            <h2
              id="edit-workspace-settings-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Editar espacio de trabajo
            </h2>
            <p className={WS_MODAL_DESCRIPTION_CLASS}>
              Nombre, visibilidad del tablero y estados CRM (nombre y color).
            </p>
          </div>

          {wsLoading && !ws ? (
            <div className="flex justify-center py-16">
              <span className={`size-9 ${SPINNER_CLASS}`} />
            </div>
          ) : !ws ? (
            <p className="p-6 text-sm text-dash-muted">
              No se pudo cargar el espacio.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className={`${WS_MODAL_FORM_CLASS} space-y-5`}>
              <div>
                <label
                  htmlFor="ews-name"
                  className={WS_LABEL_CLASS}
                >
                  Nombre
                </label>
                <input
                  id="ews-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClassName}
                  autoComplete="off"
                />
              </div>

              <div className={WS_GROUP_CLASS}>
                <p className={WS_GROUP_TITLE_CLASS}>
                  Mostrar en este workspace
                </p>
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showTasks}
                    onChange={(e) => setShowTasks(e.target.checked)}
                    className={WS_CHECKBOX_CLASS}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-dash-ink">
                      Tareas
                    </span>
                    <span className="block text-xs text-dash-muted">
                      Pestaña y columnas de tareas generales del workspace
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showActivities}
                    onChange={(e) => setShowActivities(e.target.checked)}
                    className={WS_CHECKBOX_CLASS}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-dash-ink">
                      Actividades
                    </span>
                    <span className="block text-xs text-dash-muted">
                      Pestaña y columnas de actividades en el tablero
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showFollowUpTasks}
                    onChange={(e) => setShowFollowUpTasks(e.target.checked)}
                    className={WS_CHECKBOX_CLASS}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-dash-ink">
                      Seguimientos
                    </span>
                    <span className="block text-xs text-dash-muted">
                      Pestaña y columnas de seguimientos
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showProposals}
                    onChange={(e) => setShowProposals(e.target.checked)}
                    className={WS_CHECKBOX_CLASS}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-dash-ink">
                      Propuestas
                    </span>
                    <span className="block text-xs text-dash-muted">
                      Pestaña y columnas de propuestas
                    </span>
                  </span>
                </label>
              </div>

              <div>
                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div className="min-w-0">
                    <p className={`${WS_GROUP_TITLE_CLASS} mb-2 sm:mb-1`}>
                      Estados CRM
                    </p>
                    <p className="text-xs text-dash-muted">
                      Agrega estados para categorizar tareas del espacio, actividades, seguimientos y
                      propuestas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddStatusModal}
                    disabled={
                      wsLoading ||
                      creatingCrmStatus ||
                      saving ||
                      isDeletingStatus ||
                      reorderSaving
                    }
                    className={`${MODAL_SECONDARY_CLASS} self-start`}
                  >
                    <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                    Añadir estado
                  </button>
                </div>
                <p id="ews-crm-reorder-live" className="sr-only" aria-live="polite" aria-atomic="true">
                  {reorderLiveMessage}
                </p>
                <ul
                  className="space-y-3"
                  onDragLeave={(e) => {
                    if (!draggingReorderId) return;
                    const rel = e.relatedTarget as Node | null;
                    if (!rel || !e.currentTarget.contains(rel)) {
                      setReorderHoverRowId(null);
                      setReorderInsertBefore(null);
                      reorderDropHintRef.current = { hoverId: null, insertBefore: true };
                    }
                  }}
                >
                  {statusRows.map((row) => (
                    <li
                      key={row.id}
                      onDragOver={(e) => {
                        if (!draggingReorderId) return;
                        if (draggingReorderId === row.id) {
                          setReorderHoverRowId(null);
                          setReorderInsertBefore(null);
                          reorderDropHintRef.current = { hoverId: null, insertBefore: true };
                          return;
                        }
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        const rect = (e.currentTarget as HTMLLIElement).getBoundingClientRect();
                        const before = e.clientY < rect.top + rect.height / 2;
                        setReorderHoverRowId(row.id);
                        setReorderInsertBefore(before);
                        reorderDropHintRef.current = { hoverId: row.id, insertBefore: before };
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromId =
                          e.dataTransfer.getData(CRM_STATUS_DND_MIME) ||
                          e.dataTransfer.getData("text/plain") ||
                          draggingReorderId;
                        if (!fromId) return;
                        const hint = reorderDropHintRef.current;
                        const insertBefore =
                          hint.hoverId === row.id ? hint.insertBefore : true;
                        handleReorderDrop(fromId, row.id, insertBefore);
                        setDraggingReorderId(null);
                        setReorderHoverRowId(null);
                        setReorderInsertBefore(null);
                        reorderDropHintRef.current = { hoverId: null, insertBefore: true };
                      }}
                      className={`relative flex flex-col gap-2 rounded-2xl border bg-dash-surface p-3 transition-[box-shadow,opacity] sm:flex-row sm:items-center sm:gap-3 ${
                        draggingReorderId === row.id
                          ? "border-dash-line-strong opacity-60"
                          : "border-dash-line"
                      } ${
                        draggingReorderId &&
                        reorderHoverRowId === row.id &&
                        draggingReorderId !== row.id
                          ? "ring-2 ring-dash-ink/40 ring-offset-2 ring-offset-dash-surface"
                          : ""
                      }`}
                    >
                      {draggingReorderId &&
                      reorderHoverRowId === row.id &&
                      draggingReorderId !== row.id &&
                      reorderInsertBefore === true ? (
                        <div
                          className="pointer-events-none absolute left-3 right-3 top-0 z-10 h-1 -translate-y-1/2 rounded-full bg-dash-ink"
                          aria-hidden
                        />
                      ) : null}
                      {draggingReorderId &&
                      reorderHoverRowId === row.id &&
                      draggingReorderId !== row.id &&
                      reorderInsertBefore === false ? (
                        <div
                          className="pointer-events-none absolute bottom-0 left-3 right-3 z-10 h-1 translate-y-1/2 rounded-full bg-dash-ink"
                          aria-hidden
                        />
                      ) : null}
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Arrastrar para reordenar: ${row.name || row.key}`}
                        draggable={
                          !reorderSaving && !saving && !isDeletingStatus && !wsLoading
                        }
                        onDragStart={(e) => {
                          e.dataTransfer.setData(CRM_STATUS_DND_MIME, row.id);
                          e.dataTransfer.setData("text/plain", row.id);
                          e.dataTransfer.effectAllowed = "move";
                          setDraggingReorderId(row.id);
                        }}
                        onDragEnd={() => {
                          setDraggingReorderId(null);
                          setReorderHoverRowId(null);
                          setReorderInsertBefore(null);
                          reorderDropHintRef.current = { hoverId: null, insertBefore: true };
                        }}
                        className="flex h-10 w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg border border-transparent text-dash-faint hover:border-dash-line hover:bg-dash-hover hover:text-dash-ink active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <HugeiconsIcon icon={DragDropVerticalIcon} size={20} />
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        {row.isDefault ? (
                          <p className="font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] text-dash-muted">
                            Por defecto
                          </p>
                        ) : null}
                        <input
                          value={row.name}
                          onChange={(e) => updateStatusRow(row.id, { name: e.target.value })}
                          disabled={reorderSaving}
                          className={inputClassName}
                          aria-label={`Nombre del estado ${row.key}`}
                        />
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <PaletteColorPicker
                          label=""
                          value={normalizeHexForPicker(row.color)}
                          onChange={(hex) =>
                            updateStatusRow(row.id, { color: hex })
                          }
                          disabled={reorderSaving}
                          ariaLabel={`Color del estado ${row.key}`}
                        />
                        <button
                          type="button"
                          onClick={() => openDeleteStatusConfirm(row)}
                          disabled={
                            row.isDefault ||
                            saving ||
                            isDeletingStatus ||
                            wsLoading ||
                            reorderSaving
                          }
                          title={
                            row.isDefault
                              ? "El estado por defecto no se puede eliminar"
                              : "Eliminar estado"
                          }
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-dash-line text-dash-muted hover:bg-red-50 hover:border-red-200 hover:text-red-600 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-red-950/40 dark:hover:border-red-900 dark:hover:text-red-400"
                          aria-label={`Eliminar estado ${row.key}`}
                        >
                          {deletingStatusId === row.id ? (
                            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <HugeiconsIcon icon={Delete02Icon} size={18} />
                          )}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`${WS_MODAL_FOOTER_CLASS} border-t border-dash-line pt-4`}>
                <button
                  type="button"
                  onClick={onClose}
                  className={MODAL_SECONDARY_CLASS}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || wsLoading || isDeletingStatus || reorderSaving}
                  className={MODAL_PRIMARY_CLASS}
                >
                  {saving ? "Guardando…" : reorderSaving ? "Guardando orden…" : "Guardar cambios"}
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>

      {addStatusModalOpen && (
        <>
          <motion.div
            key="ews-add-status-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${WS_BACKDROP_CLASS} z-[130]`}
            onClick={closeAddStatusModal}
            aria-hidden
          />
          <motion.div
            key="ews-add-status-dialog"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className={`${WS_MODAL_POSITION_CLASS} z-[135]`}
          >
            <div
              className={`${WS_MODAL_PANEL_CLASS} sm:max-w-md`}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ews-add-crm-status-title"
            >
              <form onSubmit={handleConfirmAddCrmStatus} className={WS_MODAL_FORM_CLASS}>
                <div>
                  <h3
                    id="ews-add-crm-status-title"
                    className={WS_MODAL_TITLE_CLASS}
                  >
                    Nuevo estado CRM
                  </h3>
                  <p className={WS_MODAL_DESCRIPTION_CLASS}>
                    Nombre y color. La clave interna se arma con el nombre.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="ews-new-crm-name"
                    className={WS_LABEL_CLASS}
                  >
                    Nombre
                  </label>
                  <input
                    id="ews-new-crm-name"
                    value={newStatusName}
                    onChange={(e) => setNewStatusName(e.target.value)}
                    className={inputClassName}
                    placeholder="Ej. En negociación, Contactado, En desarrollo, etc."
                    autoComplete="off"
                    autoFocus
                  />
                </div>
                <PaletteColorPicker
                  value={normalizeHexForPicker(newStatusColor)}
                  onChange={(hex) => setNewStatusColor(hex)}
                  disabled={creatingCrmStatus || isDeletingStatus || reorderSaving}
                  ariaLabel="Color del nuevo estado CRM"
                />
                <div className={`${WS_MODAL_FOOTER_CLASS} border-t border-dash-line pt-4`}>
                  <button
                    type="button"
                    onClick={closeAddStatusModal}
                    className={MODAL_SECONDARY_CLASS}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creatingCrmStatus || isDeletingStatus || reorderSaving}
                    className={MODAL_PRIMARY_CLASS}
                  >
                    {creatingCrmStatus ? "Creando…" : "Crear estado"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}

      <ConfirmModal
        isOpen={statusPendingDelete != null}
        onClose={closeDeleteStatusConfirm}
        onConfirm={() => void handleConfirmDeleteStatus()}
        title="Eliminar estado CRM"
        message={deleteStatusConfirmMessage}
        confirmText="Eliminar"
        cancelText="Cancelar"
        isLoading={
          statusPendingDelete != null &&
          deletingStatusId === statusPendingDelete.id
        }
        confirmButtonColor="red"
        stackedOverModal
      />
    </AnimatePresence>
  );
}
