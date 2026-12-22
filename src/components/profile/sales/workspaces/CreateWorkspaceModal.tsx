"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import {
  CREATE_SAAS_WORKSPACE_MUTATION,
  SAAS_WORKSPACES_QUERY,
  type CreateSaasWorkspaceMutation,
  type CreateSaasWorkspaceVariables,
} from "kadesh/components/profile/sales/workspaces/queries";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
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

export interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  companyId: string | null;
}

export default function CreateWorkspaceModal({
  isOpen,
  onClose,
  userId,
  companyId,
}: CreateWorkspaceModalProps) {
  const [name, setName] = useState("");
  const [showTasks, setShowTasks] = useState(true);
  const [showActivities, setShowActivities] = useState(true);
  const [showProposals, setShowProposals] = useState(true);
  const [showFollowUpTasks, setShowFollowUpTasks] = useState(true);
  const { setCurrentWorkspaceId } = useWorkspaceContext();

  useApplyOnKeyChange(isOpen, () => {
    if (!isOpen) return;
    setName("");
    setShowTasks(true);
    setShowActivities(true);
    setShowProposals(true);
    setShowFollowUpTasks(true);
  });

  const [createWs, { loading }] = useMutation<
    CreateSaasWorkspaceMutation,
    CreateSaasWorkspaceVariables
  >(CREATE_SAAS_WORKSPACE_MUTATION, {
    refetchQueries: [{ query: SAAS_WORKSPACES_QUERY }],
    awaitRefetchQueries: true,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      sileo.warning({ title: "Escribe un nombre para el espacio" });
      return;
    }
    if (!companyId?.trim()) {
      sileo.warning({ title: "No se pudo obtener la empresa. Vuelve a intentar en unos segundos." });
      return;
    }
    try {
      const { data } = await createWs({
        variables: {
          data: {
            name: trimmed,
            members: { connect: [{ id: userId }] },
            company: { connect: { id: companyId.trim() } },
            showTasks,
            showActivities,
            showProposals,
            showFollowUpTasks,
          },
        },
      });
      const id = data?.createSaasWorkspace?.id;
      if (id) setCurrentWorkspaceId(id);
      sileo.success({ title: "Espacio creado" });
      onClose();
    } catch (err: unknown) {
      const msg = friendlyErrorText(err, "No se pudo crear el espacio");
      sileo.error({ title: msg });
    }
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="cw-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="cw-dialog"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`${WS_MODAL_POSITION_CLASS} z-[125]`}
      >
        <div
          className={`${WS_MODAL_PANEL_CLASS} sm:max-w-md`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-workspace-title"
        >
          <div className={WS_MODAL_HEADER_CLASS}>
            <h2
              id="create-workspace-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Nuevo espacio de trabajo
            </h2>
            <p className={WS_MODAL_DESCRIPTION_CLASS}>
              Agrupa tareas del espacio, actividades de ventas, seguimientos y propuestas en un mismo
              contexto.
            </p>
          </div>
          <form onSubmit={handleSubmit} className={WS_MODAL_FORM_CLASS}>
            <div>
              <label
                htmlFor="ws-name"
                className={WS_LABEL_CLASS}
              >
                Nombre
              </label>
              <input
                id="ws-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Equipo norte, Cuenta ACME…"
                className={WS_INPUT_CLASS}
                autoFocus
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
                    Mostrar tareas generales del workspace (no son actividades de ventas ni
                    seguimientos de lead)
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
                    Mostrar actividades de ventas en este espacio de trabajo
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
                    Mostrar tareas de seguimiento de CRM en este workspace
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
                    Mostrar propuestas de CRM en este workspace
                  </span>
                </span>
              </label>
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
                disabled={loading || !companyId?.trim()}
                className={MODAL_PRIMARY_CLASS}
              >
                {loading ? "Guardando…" : "Crear espacio"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
