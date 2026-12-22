"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useMutation } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import {
  TECH_PROPOSALS_QUERY,
  TECH_PROPOSALS_COUNT_QUERY,
  CREATE_TECH_PROPOSAL_MUTATION,
  UPDATE_TECH_PROPOSAL_MUTATION,
  type TechProposalsVariables,
  type TechProposalsResponse,
  type CreateTechProposalVariables,
  type CreateTechProposalMutation,
  type UpdateTechProposalVariables,
  type UpdateTechProposalMutation,
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import { PLAN_FEATURE_KEYS, PROPOSAL_STATUS } from "kadesh/constants/constans";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { Routes } from "kadesh/core/routes";
import Link from "next/link";
import ProposalDetailModal from "./ProposalDetailModal";
import CreateProjectModal from "./CreateProjectModal";
import { hasPlanFeature } from "../helpers/plan-features";
import { useSubscription } from "../SubscriptionContext";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { workspaceConnectPayload } from "kadesh/components/profile/sales/workspaces/workspace-connect";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { ModalPortal } from "kadesh/components/shared";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_GHOST_MD_CLASS,
  MODAL_ROW_BUTTON_CLASS,
  MODAL_ROW_BUTTON_INK_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_SECTION_LABEL_CLASS,
  MODAL_TABLE_HEAD_ROW_CLASS,
  MODAL_TABLE_WRAP_CLASS,
  MODAL_TH_CLASS,
  MODAL_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
  SPINNER_CLASS,
} from "./detailLeadStyles";

const PROPOSAL_STATUS_OPTIONS = Object.values(PROPOSAL_STATUS);


function formatDateForInput(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface RegisterProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  leadId: string;
  userId: string;
}

export default function RegisterProposalModal({
  isOpen,
  onClose,
  onSuccess,
  leadId,
  userId,
}: RegisterProposalModalProps) {
  const { currentWorkspaceId } = useWorkspaceContext();
  const { subscription } = useSubscription();
  const { data: userData } = useStableQuery<UserCompanyCategoriesResponse, UserCompanyCategoriesVariables>(
    USER_COMPANY_CATEGORIES_QUERY,
    {
      variables: { where: { id: userId } },
      skip: !userId,
    },
  );
  const salesComission = userData?.user?.salesComission ?? 0;
  const [sentDate, setSentDate] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [status, setStatus] = useState<string>(PROPOSAL_STATUS.ENVIADA);
  const [product, setProduct] = useState("");
  const [notes, setNotes] = useState("");
  const [fileOrUrl, setFileOrUrl] = useState("");
  const [createProjectProposalId, setCreateProjectProposalId] = useState<string | null>(null);

  const proposalsWhere: TechProposalsVariables["where"] = mergeWorkspaceFilter(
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

  const { data: proposalsData, loading: proposalsLoading, refetch } = useQuery<
    TechProposalsResponse,
    TechProposalsVariables
  >(TECH_PROPOSALS_QUERY, {
    variables: { where: proposalsWhere },
    skip: !isOpen || !leadId || !userId,
    fetchPolicy: "network-only",
  });

  const [createProposal, { loading: creating }] = useMutation<
    CreateTechProposalMutation,
    CreateTechProposalVariables
  >(CREATE_TECH_PROPOSAL_MUTATION, {
    refetchQueries: [
      { query: TECH_PROPOSALS_QUERY, variables: { where: proposalsWhere } },
      { query: TECH_PROPOSALS_COUNT_QUERY, variables: { where: proposalsWhere } },
    ],
  });

  const [updateProposal, { loading: updating }] = useMutation<
    UpdateTechProposalMutation,
    UpdateTechProposalVariables
  >(UPDATE_TECH_PROPOSAL_MUTATION, {
    refetchQueries: [
      { query: TECH_PROPOSALS_QUERY, variables: { where: proposalsWhere } },
      { query: TECH_PROPOSALS_COUNT_QUERY, variables: { where: proposalsWhere } },
    ],
  });

  const proposals = proposalsData?.techProposals ?? [];

  type ProposalItem = (typeof proposals)[number];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingProposal, setEditingProposal] = useState<ProposalItem | null>(null);

  const submitting = creating || updating;
  const isEditing = editingProposal != null;

  useApplyOnKeyChange(isOpen, () => {
    if (isOpen) {
      resetForm();
      setSelectedId(null);
      setEditingProposal(null);
    }
  });

  const fillFormForEdit = (p: ProposalItem) => {
    setEditingProposal(p);
    setSelectedId(null);
    setSentDate(formatDateForInput(p.sentDate));
    setAmount(p.amount != null ? String(p.amount) : "");
    setStatus(p.status);
    setFileOrUrl(p.fileOrUrl ?? "");
    setProduct(p.product ?? "");
    setNotes(p.notes ?? "");
  };

  function resetForm() {
    setSentDate(formatDateForInput(new Date().toISOString()));
    setAmount("");
    setStatus(PROPOSAL_STATUS.ENVIADA);
    setFileOrUrl("");
    setProduct("");
    setNotes("");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId && !isEditing) {
      sileo.warning({ title: "Debes iniciar sesión para enviar una propuesta" });
      return;
    }
    if (!fileOrUrl.trim()) {
      sileo.warning({ title: "La URL o referencia al archivo es obligatoria" });
      return;
    }
    const amountNum = amount.trim() ? parseFloat(amount) : null;
    if (amountNum != null && (Number.isNaN(amountNum) || amountNum < 0)) {
      sileo.warning({ title: "El monto debe ser un número válido" });
      return;
    }
    try {
      if (isEditing && editingProposal) {
        await updateProposal({
          variables: {
            where: { id: editingProposal.id },
            data: {
              sentDate: sentDate || formatDateForInput(new Date().toISOString()),
              amount: amountNum,
              status: status || PROPOSAL_STATUS.ENVIADA,
              fileOrUrl: fileOrUrl.trim(),
              product: product.trim() || null,
              notes: notes.trim() || null,
            },
          },
        });
        sileo.success({ title: "Propuesta actualizada" });
        setEditingProposal(null);
        setSentDate(formatDateForInput(new Date().toISOString()));
        setAmount("");
        setStatus(PROPOSAL_STATUS.ENVIADA);
        setFileOrUrl("");
        setProduct("");
        setNotes("");
      } else {
        await createProposal({
          variables: {
            data: {
              sentDate: sentDate || formatDateForInput(new Date().toISOString()),
              amount: amountNum ?? undefined,
              status: status || PROPOSAL_STATUS.ENVIADA,
              fileOrUrl: fileOrUrl.trim(),
              product: product.trim() || null,
              notes: notes.trim() || null,
              businessLead: { connect: { id: leadId } },
              assignedSeller: { connect: { id: userId } },
              createdBy: { connect: { id: userId } },
              ...workspaceConnectPayload(currentWorkspaceId),
            },
          },
        });
        sileo.success({ title: "Propuesta registrada" });
        onSuccess?.();
      }
      resetForm();
      refetch();
    } catch {
      sileo.error({
        title: isEditing ? "No se pudo actualizar la propuesta" : "No se pudo registrar la propuesta",
        description: "Intenta de nuevo más tarde.",
      });
    }
  };

  const hasProjectsFeature = hasPlanFeature(
    subscription?.planFeatures ?? null,
    PLAN_FEATURE_KEYS.PROJECTS
  ) || false;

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
                  Enviar propuesta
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
                  Propuestas registradas
                </p>
                {proposalsLoading ? (
                  <div className="flex justify-center py-6">
                    <span className={`${SPINNER_CLASS} size-8`} />
                  </div>
                ) : proposals.length === 0 ? (
                  <p className="text-sm text-dash-muted py-4">
                    Aún no hay propuestas para este lead.
                  </p>
                ) : (
                  <div className={MODAL_TABLE_WRAP_CLASS}>
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className={MODAL_TABLE_HEAD_ROW_CLASS}>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Fecha envío
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Monto
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS}`}>
                            Estado
                          </th>
                          <th className={`text-left ${MODAL_TH_CLASS} max-w-[160px]`}>
                            Producto
                          </th>
                          <th className={`text-right ${MODAL_TH_CLASS} w-[100px]`}>
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {proposals.map((p) => (
                          <tr
                            key={p.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedId(p.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedId(p.id);
                              }
                            }}
                            className={`border-b border-dash-line hover:bg-dash-hover cursor-pointer transition-colors ${
                              editingProposal?.id === p.id
                                ? "bg-[color-mix(in_srgb,#f7945e_9%,transparent)]"
                                : ""
                            }`}
                          >
                            <td className="px-3 py-2 text-dash-muted whitespace-nowrap">
                              {formatDateShort(p.sentDate,false)}
                            </td>
                            <td className="px-3 py-2 text-dash-ink">
                              {p.amount != null ? `$${Number(p.amount).toLocaleString("es-MX")}` : "—"}
                            </td>
                            <td className="px-3 py-2 text-dash-ink">
                              {p.status}
                            </td>
                            <td className="px-3 py-2 text-dash-muted max-w-[160px] truncate" title={p.product ?? undefined}>
                              {p.product ?? "—"}
                            </td>
                            <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex justify-end gap-2">
                                {p.status === PROPOSAL_STATUS.COMPRADA && hasProjectsFeature && (
                                  p.project?.id ? (
                                    <Link
                                      href={Routes.panelProject(p.project.id)}
                                      className={MODAL_ROW_BUTTON_CLASS}
                                    >
                                      Ver proyecto
                                    </Link>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setCreateProjectProposalId(p.id)}
                                      className={MODAL_ROW_BUTTON_INK_CLASS}
                                    >
                                      Crear proyecto
                                    </button>
                                  )
                                )}
                                <button
                                  type="button"
                                  onClick={() => fillFormForEdit(p)}
                                  className={MODAL_ROW_BUTTON_CLASS}
                                >
                                  Editar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              <ProposalDetailModal
                proposalId={selectedId}
                isOpen={!!selectedId}
                onClose={() => setSelectedId(null)}
              />

              <CreateProjectModal
                proposalId={createProjectProposalId}
                leadId={leadId}
                userId={userId}
                isOpen={!!createProjectProposalId}
                onClose={() => setCreateProjectProposalId(null)}
                onSuccess={() => {
                  onSuccess?.();
                  refetch();
                }}
              />

              <div className="border-t border-dash-line pt-4">
                <p className={`${MODAL_SECTION_LABEL_CLASS} mb-3`}>
                  {isEditing ? "Editar Propuesta" : "Nueva propuesta"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pb-2">
                <div>
                  <label
                    htmlFor="proposal-sentDate"
                    className={FORM_LABEL_CLASS}
                  >
                    Fecha envío <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <input
                    id="proposal-sentDate"
                    type="date"
                    required
                    value={sentDate}
                    onChange={(e) => setSentDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="proposal-product"
                    className={FORM_LABEL_CLASS}
                  >
                    Producto o servicio principal
                  </label>
                  <input
                    id="proposal-product"
                    type="text"
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    placeholder="Ej. Paquete pro, plan starter, etc."
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="proposal-amount"
                    className={FORM_LABEL_CLASS}
                  >
                    Monto
                  </label>
                  <input
                    id="proposal-amount"
                    type="number"
                    min={0}
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className={INPUT_CLASS}
                  />
                  {salesComission > 0 && amount.trim() && !Number.isNaN(Number(amount)) && Number(amount) > 0 && (
                    <p className="mt-1 text-xs text-dash-muted">
                      Tu comisión estimada con {salesComission}% es{" "}
                      <span className="font-semibold text-dash-ink">
                        $
                        {(
                          (Number(amount) * salesComission) /
                          100
                        ).toLocaleString("es-MX", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      .
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="proposal-notes"
                    className={FORM_LABEL_CLASS}
                  >
                    Notas o condiciones de la propuesta
                  </label>
                  <textarea
                    id="proposal-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Plazos, condiciones especiales, alcances y límites de la propuesta..."
                    className={`${INPUT_CLASS} resize-none`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="proposal-status"
                    className={FORM_LABEL_CLASS}
                  >
                    Estado
                  </label>
                  <select
                    id="proposal-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {PROPOSAL_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proposal-fileOrUrl"
                    className={FORM_LABEL_CLASS}
                  >
                    URL o referencia al archivo <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>

                  <input
                    id="proposal-fileOrUrl"
                    type="text"
                    required
                    value={fileOrUrl}
                    onChange={(e) => setFileOrUrl(e.target.value)}
                    placeholder="Pega aquí el enlace del doc o de la tarea..."
                    className={INPUT_CLASS}
                  />
                   <p className="text-xs text-dash-muted mt-2">
                    Crea el documento (si aún no tienes uno) y pega aquí el enlace. Es importate que el link que pegues sea el que no este restringido.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a
                      href="https://docs.google.com/document/create"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={MODAL_GHOST_MD_CLASS}
                    >
                      Crear documento propuesta
                    </a>
                  </div>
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
                        setEditingProposal(null);
                        setSentDate(formatDateForInput(new Date().toISOString()));
                        setAmount("");
                        setStatus(PROPOSAL_STATUS.ENVIADA);
                        setFileOrUrl("");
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
                    {submitting ? "Guardando..." : isEditing ? "Guardar cambios" : "Registrar propuesta"}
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
