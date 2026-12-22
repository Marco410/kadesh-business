"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight01Icon, Cancel01Icon, FolderIcon } from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import CreateProjectModal from "./CreateProjectModal";
import { ModalPortal } from "kadesh/components/shared";
import {
  ACCENT_LINK_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_TITLE_CLASS,
} from "./detailLeadStyles";

export type LeadProjectListItem = {
  id: string;
  name: string;
  description: string | null;
  status: string | null;
  createdAt: string;
};

export default function LeadProjectsModal({
  isOpen,
  onClose,
  projects,
  leadBusinessName,
  leadId,
  userId,
  onProjectCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  projects: LeadProjectListItem[] | null | undefined;
  leadBusinessName?: string | null;
  leadId: string;
  userId: string;
  onProjectCreated?: () => void;
}) {
  const list = projects ?? [];
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const canCreateProject = Boolean(leadId && userId);

  useApplyOnKeyChange(isOpen, () => {
    if (!isOpen) setIsCreateProjectOpen(false);
  });

  return (
    <ModalPortal>
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-black/45 flex items-center justify-center p-4"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="lead-projects-modal-title"
              className={`${MODAL_PANEL_CLASS} max-w-lg max-h-[min(85vh,640px)]`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={MODAL_HEADER_CLASS}>
                <div className="min-w-0">
                  <h2
                    id="lead-projects-modal-title"
                    className={MODAL_TITLE_CLASS}
                  >
                    Proyectos del cliente
                  </h2>
                  {leadBusinessName ? (
                    <p className="text-xs text-dash-muted mt-0.5 truncate">
                      {leadBusinessName}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className={MODAL_CLOSE_CLASS}
                  aria-label="Cerrar"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={22} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                {list.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-dash-line-strong px-4 py-10 text-center">
                    <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-dash-surface-2 text-dash-muted">
                      <HugeiconsIcon icon={FolderIcon} size={24} />
                    </span>
                    <p className="text-sm font-medium text-dash-ink">
                      Sin proyectos aún
                    </p>
                    <p className="text-xs text-dash-muted mt-1 max-w-xs mx-auto">
                      Crea un proyecto desde una propuesta comprada o desde la sección de proyectos.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {list.map((p) => {
                      return (
                        <li
                          key={p.id}
                          className="rounded-2xl bg-dash-surface-2 p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-dash-ink truncate">
                                {p.name}
                              </p>
                              <p className="mt-0.5 font-k-mono text-[0.68rem] text-dash-faint">
                                Creado {formatDateShort(p.createdAt, false)}
                              </p>
                            </div>
                            {p.status ? (
                              <span
                                className="inline-flex shrink-0 rounded-full border border-dash-line bg-dash-surface px-2.5 py-0.5 text-xs font-medium text-dash-ink"
                              >
                                {p.status}
                              </span>
                            ) : null}
                          </div>
                          {p.description ? (
                            <p className="text-xs text-dash-muted mt-2 line-clamp-2">
                              {p.description}
                            </p>
                          ) : null}
                          <div className="mt-3 flex justify-end">
                            <Link
                              href={Routes.panelProject(p.id)}
                              onClick={onClose}
                              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${ACCENT_LINK_CLASS}`}
                            >
                              Ver detalle
                              <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="shrink-0 border-t border-dash-line px-5 py-3">
                <button
                  type="button"
                  disabled={!canCreateProject}
                  onClick={() => setIsCreateProjectOpen(true)}
                  className={`${MODAL_PRIMARY_CLASS} w-full`}
                >
                  <HugeiconsIcon icon={Add01Icon} size={18} />
                  Crear proyecto
                </button>
              </div>
            </div>
          </motion.div>

          <CreateProjectModal
            proposalId={null}
            leadId={leadId}
            userId={userId}
            isOpen={isCreateProjectOpen}
            onClose={() => setIsCreateProjectOpen(false)}
            onSuccess={() => {
              onProjectCreated?.();
            }}
          />
        </>
      )}
    </AnimatePresence>
    </ModalPortal>
  );
}
