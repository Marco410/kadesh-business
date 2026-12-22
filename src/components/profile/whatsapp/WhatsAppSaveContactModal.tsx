"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApolloClient, useMutation } from "@apollo/client";
import { sileo } from "sileo";
import {
  ADD_OWN_LEAD_MUTATION,
  type AddOwnLeadResult,
  type AddOwnLeadVariables,
} from "kadesh/components/profile/sales/lead";
import {
  LINK_WHATSAPP_CONTACT_TO_LEAD_MUTATION,
  WHATSAPP_CONVERSATIONS_QUERY,
  type LinkWhatsAppContactToLeadResponse,
  type LinkWhatsAppContactToLeadVariables,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_BACKDROP_CLASS,
  MODAL_DESCRIPTION_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_POSITION_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_TITLE_CLASS,
} from "./whatsappStyles";

export interface WhatsAppSaveContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Teléfono tal como llegó (con lada). */
  phone: string;
  /** Últimos 10 dígitos: con esto se enlazan los mensajes que ya llegaron. */
  phoneKey: string;
  /** Nombre de perfil de WhatsApp, si lo mandó; si no, vacío. */
  suggestedName: string;
  onSaved: (client: { id: string; name: string }) => void;
}

/**
 * Convierte en cliente un número que escribió solo: crea el cliente (mismo `addOwnLead` del
 * CRM) y enlaza el historial que ya tenía, para que la conversación pase a ser la del cliente
 * en vez de quedarse como "número nuevo".
 */
export default function WhatsAppSaveContactModal({
  isOpen,
  onClose,
  phone,
  phoneKey,
  suggestedName,
  onSaved,
}: WhatsAppSaveContactModalProps) {
  const client = useApolloClient();
  const [name, setName] = useState(suggestedName);

  const [addOwnLead, { loading: creating }] = useMutation<
    AddOwnLeadResult,
    AddOwnLeadVariables
  >(ADD_OWN_LEAD_MUTATION);
  const [linkContact, { loading: linking }] = useMutation<
    LinkWhatsAppContactToLeadResponse,
    LinkWhatsAppContactToLeadVariables
  >(LINK_WHATSAPP_CONTACT_TO_LEAD_MUTATION);

  const busy = creating || linking;
  const canSave = name.trim().length > 0 && !busy;

  const handleSave = async () => {
    if (!canSave) return;
    try {
      const created = await addOwnLead({
        variables: {
          input: { businessName: name.trim(), phone, source: "WhatsApp" },
        },
      });
      const payload = created.data?.addOwnLead;
      if (!payload?.success || !payload.leadId) {
        sileo.error({ title: payload?.message || "No se pudo guardar el cliente" });
        return;
      }

      const linked = await linkContact({
        variables: { businessLeadId: payload.leadId, phone: phoneKey },
      });
      if (!linked.data?.linkWhatsAppContactToLead.success) {
        // El cliente ya existe: no se pierde nada, solo el historial previo queda aparte.
        sileo.error({
          title: "Cliente guardado, pero no se pudo enlazar la conversación anterior",
        });
      }

      await client.refetchQueries({ include: [WHATSAPP_CONVERSATIONS_QUERY] });
      onSaved({ id: payload.leadId, name: name.trim() });
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo guardar el cliente"),
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${MODAL_BACKDROP_CLASS} z-[80]`}
            onClick={() => !busy && onClose()}
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className={`${MODAL_POSITION_CLASS} z-[90]`}
          >
            <div
              className={`${MODAL_PANEL_CLASS} sm:max-w-md`}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="whatsapp-save-contact-title"
            >
              <div className={MODAL_HEADER_CLASS}>
              <h3 id="whatsapp-save-contact-title" className={MODAL_TITLE_CLASS}>
                Guardar como cliente
              </h3>
              <p className={MODAL_DESCRIPTION_CLASS}>
                Esta conversación pasa a ser la de tu cliente y queda en Clientes.
              </p>
              </div>

              <div className="px-5 py-5 sm:px-6">
              <label className="block">
                <span className={FORM_LABEL_CLASS}>
                  Nombre
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={busy}
                  autoFocus
                  placeholder="Ej. Juan Pérez"
                  className={INPUT_CLASS}
                />
              </label>
              <p className="mt-2 text-xs text-dash-muted">
                Teléfono: <span className="font-k-mono tabular-nums text-dash-ink">{phone}</span>
              </p>

              <div className={`${MODAL_FOOTER_CLASS} mt-5`}>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className={MODAL_SECONDARY_CLASS}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={!canSave}
                  className={MODAL_PRIMARY_CLASS}
                >
                  {busy ? "Guardando..." : "Guardar cliente"}
                </button>
              </div>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
