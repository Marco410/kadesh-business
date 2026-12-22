"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import {
  TECH_PROPOSAL_QUERY,
  type TechProposalVariables,
  type TechProposalResponse,
} from "kadesh/components/profile/sales/queries";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import { ModalPortal } from "kadesh/components/shared";
import { hasPlanFeature } from "../helpers/plan-features";
import { PLAN_FEATURE_KEYS } from "kadesh/constants/constans";
import { useSubscription } from "../SubscriptionContext";
import {
  ACCENT_LINK_CLASS,
  DETAIL_LABEL_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_SM_CLASS,
  SPINNER_CLASS,
} from "./detailLeadStyles";

interface ProposalDetailModalProps {
  proposalId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProposalDetailModal({
  proposalId,
  isOpen,
  onClose,
}: ProposalDetailModalProps) {
  const { subscription } = useSubscription();
  const { data, loading } = useQuery<
    TechProposalResponse,
    TechProposalVariables
  >(TECH_PROPOSAL_QUERY, {
    variables: { where: { id: proposalId ?? "" } },
    skip: !isOpen || !proposalId,
  });

  const proposal = data?.techProposal ?? null;

  if (!isOpen) return null;

  const hasProjectsFeature = hasPlanFeature(
    subscription?.planFeatures ?? null,
    PLAN_FEATURE_KEYS.PROJECTS
  ) || false;

  return (
    <ModalPortal>
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="proposal-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/45 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      />
      <motion.div
        key="proposal-detail-content"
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
              Detalle de propuesta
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
            ) : !proposal ? (
              <p className="text-sm text-dash-muted">
                No se encontró la propuesta.
              </p>
            ) : (
              <>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Fecha envío
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(proposal.sentDate)}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Monto
                  </p>
                  <p className="text-sm text-dash-ink">
                    {proposal.amount != null
                      ? `$${Number(proposal.amount).toLocaleString("es-MX")}`
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Estado
                  </p>
                  <p className="text-sm text-dash-ink">
                    {proposal.status}
                  </p>
                </div>
              {proposal.product && (
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Producto
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap">
                    {proposal.product}
                  </p>
                </div>
              )}
                {proposal.businessLead && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Empresa
                    </p>
                    <p className="text-sm text-dash-ink">
                      {proposal.businessLead.businessName}
                    </p>
                  </div>
                )}

                {proposal.project?.id && hasProjectsFeature && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Proyecto
                    </p>
                    <Link
                      href={Routes.panelProject(proposal.project.id)}
                      className={`text-sm font-medium ${ACCENT_LINK_CLASS}`}
                    >
                      Ver proyecto →
                    </Link>
                  </div>
                )}
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                  URL / archivo
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap break-all">
                    {proposal.fileOrUrl ? (
                      <a
                        href={proposal.fileOrUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={ACCENT_LINK_CLASS}
                      >
                        {proposal.fileOrUrl}
                      </a>
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
              {proposal.notes && (
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Notas
                  </p>
                  <p className="text-sm text-dash-ink whitespace-pre-wrap">
                    {proposal.notes}
                  </p>
                </div>
              )}
                <div>
                  <p className={DETAIL_LABEL_CLASS}>
                    Registrado
                  </p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(proposal.createdAt)}
                  </p>
                </div>
                {proposal.updatedAt && (
                  <div>
                    <p className={DETAIL_LABEL_CLASS}>
                      Actualizado
                    </p>
                    <p className="text-sm text-dash-ink">
                      {formatDateShort(proposal.updatedAt)}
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
