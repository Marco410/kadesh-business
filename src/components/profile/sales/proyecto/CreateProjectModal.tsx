"use client";

import { useEffect, useRef, useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  CREATE_SAAS_PROJECT_MUTATION,
  type CreateSaasProjectVariables,
  type CreateSaasProjectMutation,
} from "kadesh/components/profile/sales/proyecto/queries";
import { PROJECT_STATUS } from "kadesh/constants/constans";
import { sileo } from "sileo";
import ClientLeadAutocomplete from "kadesh/components/shared/ClientLeadAutocomplete";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "../queries";
import ProjectCreateForm, {
  type ProjectCreateFormValues,
} from "./ProjectCreateForm";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_CLASS,
} from "../detail_lead/detailLeadStyles";
import { quotationModalTransition } from "../quotations/motion";

interface CreateProjectModalProps {
  proposalId: string | null;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const emptyValues = (): ProjectCreateFormValues => ({
  name: "",
  serviceType: "",
  startDate: "",
  estimatedEndDate: "",
  description: "",
  urlData: "",
  status: PROJECT_STATUS.PENDIENTE,
});

export default function CreateProjectModal({
  proposalId,
  userId,
  isOpen,
  onClose,
  onSuccess,
}: CreateProjectModalProps) {
  const [values, setValues] = useState<ProjectCreateFormValues>(emptyValues);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  // Brand v2 modal entrance: short fade (scale 0.98, 160 ms), like the quotation and lead-detail modals.
  const transition = quotationModalTransition(reduce);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !isOpen || !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;

  const [createProject, { loading: creating }] = useMutation<
    CreateSaasProjectMutation,
    CreateSaasProjectVariables
  >(CREATE_SAAS_PROJECT_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Proyecto creado" });
      onSuccess?.();
      handleClose();
    },
    onError: (err) => {
      sileo.error({ title: friendlyErrorText(err, "No se pudo crear el proyecto") });
    },
  });

  function handleClose() {
    setValues(emptyValues());
    setSelectedLeadId(null);
    onClose();
  }

  useApplyOnKeyChange([isOpen, userId].join("\0"), () => {
    if (!isOpen) return;
    setSelectedLeadId(null);
  });

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => nameInputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [isOpen, userId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !creating) handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, creating]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.name.trim()) {
      sileo.error({ title: "El nombre del proyecto es obligatorio" });
      return;
    }
    if (!companyId) {
      sileo.error({ title: "No se pudo obtener la empresa" });
      return;
    }
    if (!selectedLeadId) {
      sileo.error({ title: "Selecciona un cliente" });
      return;
    }

    createProject({
      variables: {
        data: {
          name: values.name.trim(),
          serviceType: values.serviceType.trim() || undefined,
          description: values.description.trim() || undefined,
          status: values.status || PROJECT_STATUS.PENDIENTE,
          startDate: values.startDate || undefined,
          estimatedEndDate: values.estimatedEndDate || undefined,
          urlData: values.urlData.trim() || undefined,
          company: { connect: { id: companyId } },
          businessLead: { connect: { id: selectedLeadId } },
          ...(proposalId && { proposal: { connect: { id: proposalId } } }),
          ...(userId && { responsible: { connect: { id: userId } } }),
        },
      },
    });
  }

  const patch = (next: Partial<ProjectCreateFormValues>) =>
    setValues((prev) => ({ ...prev, ...next }));

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div data-body-scroll-lock
            key="create-project-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition}
            className={`fixed inset-0 z-[70] ${MODAL_BACKDROP_CLASS}`}
            onClick={handleClose}
          />
          <motion.div
            key="create-project-content"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={transition}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-project-title"
              className={`${MODAL_PANEL_CLASS} max-h-[min(88vh,640px)] max-w-lg`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={MODAL_HEADER_CLASS}>
                <div className="min-w-0">
                  <h2
                    id="create-project-title"
                    className={MODAL_TITLE_CLASS}
                  >
                    Nuevo proyecto
                  </h2>
                  <p className="mt-1 text-sm text-dash-muted">
                    Nombre y cliente bastan. Lo demás es opcional.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className={`${MODAL_CLOSE_CLASS} -mr-1.5`}
                  aria-label="Cerrar"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={18} />
                </button>
              </div>

              <ProjectCreateForm
                values={values}
                onChange={patch}
                nameInputRef={nameInputRef}
                creating={creating}
                canSubmit={Boolean(values.name.trim() && selectedLeadId)}
                onSubmit={handleSubmit}
                onCancel={handleClose}
                extraAfterName={
                  <ClientLeadAutocomplete
                    id="project-client"
                    userId={userId}
                    enabled={isOpen}
                    selectedLeadId={selectedLeadId}
                    onSelectedLeadIdChange={setSelectedLeadId}
                    placeholder="Buscar por nombre"
                    required
                  />
                }
              />
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
