"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import {
  CREATE_SAAS_QUOTATION_MUTATION,
  type CreateSaasQuotationResponse,
  type CreateSaasQuotationVariables,
} from "./queries";
import { ClientLeadAutocomplete } from "kadesh/components/shared";
import { useRouter } from "next/navigation";
import { Routes } from "kadesh/core/routes";
import { quotationModalTransition } from "./motion";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_BACKDROP_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_TITLE_CLASS,
} from "../detail_lead/detailLeadStyles";
import { friendlyErrorText } from "kadesh/utils/errorText";

export interface QuotationCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  companyId: string;
  userId: string;
}

export default function QuotationCreateModal({
  isOpen,
  onClose,
  onSuccess,
  companyId,
  userId,
}: QuotationCreateModalProps) {
  const [leadId, setLeadId] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");
  const router = useRouter();
  const reduce = useReducedMotion();
  const transition = quotationModalTransition(reduce);

  useApplyOnKeyChange(isOpen, () => {
    if (!isOpen) return;
    setLeadId("");
    setValidUntil("");
    setNotes("");
  });

  const [createQuotation, { loading }] = useMutation<
    CreateSaasQuotationResponse,
    CreateSaasQuotationVariables
  >(CREATE_SAAS_QUOTATION_MUTATION, {
    onCompleted: (data) => {
      const id = data.createSaasQuotation?.id;
      if (!id) {
        sileo.error({
          title: "La cotización se creó pero no se recibió el ID. Revisa la lista.",
        });
        onSuccess?.();
        onClose();
        return;
      }
      sileo.success({
        title: "Cotización creada.",
        description: "Redirigiendo a la cotización...",
      });
      router.push(Routes.panelQuotation(id));
      onSuccess?.();
      onClose();
    },
    onError: (err) => {
      sileo.error({ title: friendlyErrorText(err, "No se pudo crear la cotización.") });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadId.trim() || loading) return;
    createQuotation({
      variables: {
        data: {
          company: { connect: { id: companyId } },
          createdBy: { connect: { id: userId } },
          assignedSeller: { connect: { id: userId } },
          lead: { connect: { id: leadId.trim() } },
          currency: "MXN",
          ...(validUntil.trim() ? { validUntil: validUntil.trim() } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
      },
    });
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div data-body-scroll-lock
            key="qc-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition}
            className={`fixed inset-0 z-[95] ${MODAL_BACKDROP_CLASS}`}
            onClick={onClose}
          />
          <motion.div
            key="qc-content"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={transition}
            className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <div
              className={`${MODAL_PANEL_CLASS} max-h-[85vh] max-w-lg`}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quotation-create-modal-title"
            >
              <div className={MODAL_HEADER_CLASS}>
                <div className="min-w-0">
                  <h4
                    id="quotation-create-modal-title"
                    className={MODAL_TITLE_CLASS}
                  >
                    Nueva cotización
                  </h4>
                  <p className="mt-1 text-sm text-dash-muted">
                    Elige el cliente. Fecha y notas son opcionales.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className={`${MODAL_CLOSE_CLASS} -mr-1.5`}
                  aria-label="Cerrar"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={18} />
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
              >
                <ClientLeadAutocomplete
                  id="qc-lead"
                  userId={userId}
                  enabled={isOpen}
                  selectedLeadId={leadId || null}
                  onSelectedLeadIdChange={(id) => setLeadId(id ?? "")}
                  placeholder="Buscar cliente por nombre"
                  required
                />

                <div>
                  <label htmlFor="qc-valid-until" className={FORM_LABEL_CLASS}>
                    Válida hasta
                  </label>
                  <input
                    id="qc-valid-until"
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className={`${INPUT_CLASS} min-h-10`}
                  />
                </div>

                <div>
                  <label htmlFor="qc-notes" className={FORM_LABEL_CLASS}>
                    Notas
                  </label>
                  <textarea
                    id="qc-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notas internas o para el cliente"
                    className={`${INPUT_CLASS} min-h-10`}
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-dash-line pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`${MODAL_SECONDARY_CLASS} min-h-11 sm:min-h-10`}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !leadId.trim()}
                    className={`${MODAL_PRIMARY_CLASS} min-h-11 sm:min-h-10`}
                  >
                    {loading ? "Creando…" : "Crear cotización"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
