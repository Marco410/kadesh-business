"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import {
  ADD_OWN_LEAD_MUTATION,
  type AddOwnLeadResult,
  type AddOwnLeadVariables,
} from "kadesh/components/profile/sales/lead";
import {
  COMPANY_WHATSAPP_TEAM_QUERY,
  type CompanyWhatsappTeamResponse,
  type CompanyWhatsappTeamVariables,
} from "./queries";
import type { WhatsAppChatTarget } from "./WhatsAppChatPanel";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { DashAvatar } from "kadesh/components/app-shell";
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
  OPTION_ROW_CLASS,
  SEGMENTED_SHELL_CLASS,
  SPINNER_CLASS,
  segmentedButtonClass,
} from "./whatsappStyles";

type Mode = "cliente" | "equipo";

export interface WhatsAppNewConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string | null;
  /** Abre el chat recién creado (cliente nuevo) o elegido (compañero de equipo). */
  onCreated: (conversation: {
    target: WhatsAppChatTarget;
    name: string;
    phone: string | null;
  }) => void;
}

/**
 * Arranca una conversación: con un cliente nuevo (alta rápida de nombre + teléfono, usando el
 * mismo `addOwnLead` del CRM) o con alguien del equipo (chat interno; no se crea nada, solo se
 * abre el chat con su teléfono de perfil).
 */
export default function WhatsAppNewConversationModal({
  isOpen,
  onClose,
  companyId,
  onCreated,
}: WhatsAppNewConversationModalProps) {
  const [mode, setMode] = useState<Mode>("cliente");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [addOwnLead, { loading }] = useMutation<
    AddOwnLeadResult,
    AddOwnLeadVariables
  >(ADD_OWN_LEAD_MUTATION);

  const { data: teamData, loading: teamLoading } = useQuery<
    CompanyWhatsappTeamResponse,
    CompanyWhatsappTeamVariables
  >(COMPANY_WHATSAPP_TEAM_QUERY, {
    variables: { companyId: companyId ?? "" },
    skip: !isOpen || !companyId,
    fetchPolicy: "cache-and-network",
  });
  const members = teamData?.companyWhatsappTeam.members ?? [];

  const canSave = name.trim().length > 0 && phone.trim().length > 0;

  const handleClose = () => {
    if (loading) return;
    setName("");
    setPhone("");
    setMode("cliente");
    onClose();
  };

  const handleSave = async () => {
    if (!canSave || loading) return;
    try {
      const result = await addOwnLead({
        variables: {
          input: {
            businessName: name.trim(),
            phone: phone.trim(),
            source: "WhatsApp",
          },
        },
      });
      const payload = result.data?.addOwnLead;
      if (!payload?.success || !payload.leadId) {
        sileo.error({ title: payload?.message || "No se pudo agregar el cliente" });
        return;
      }
      onCreated({
        target: { kind: "lead", id: payload.leadId },
        name: name.trim(),
        phone: phone.trim(),
      });
      setName("");
      setPhone("");
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo agregar el cliente"),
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
            onClick={handleClose}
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
              aria-labelledby="whatsapp-new-conversation-title"
            >
              <div className={MODAL_HEADER_CLASS}>
              <h3 id="whatsapp-new-conversation-title" className={MODAL_TITLE_CLASS}>
                Nueva conversación
              </h3>

              <div
                role="tablist"
                aria-label="Tipo de conversación"
                className={`${SEGMENTED_SHELL_CLASS} mt-3`}
              >
                {(["cliente", "equipo"] as const).map((item) => {
                  const selected = mode === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setMode(item)}
                      className={segmentedButtonClass(selected)}
                    >
                      {item === "cliente" ? "Cliente" : "Mi equipo"}
                    </button>
                  );
                })}
              </div>
              </div>

              <div className="px-5 py-5 sm:px-6">

              {mode === "cliente" ? (
                <>
                  <p className={MODAL_DESCRIPTION_CLASS}>
                    Agrega el cliente con su nombre y teléfono para poder escribirle. Queda
                    guardado en tus clientes.
                  </p>

                  <div className="mt-4 flex flex-col gap-4">
                    <label className="block">
                      <span className={FORM_LABEL_CLASS}>
                        Nombre
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                        autoFocus
                        placeholder="Ej. Juan Pérez"
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block">
                      <span className={FORM_LABEL_CLASS}>
                        Teléfono (con lada)
                      </span>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={loading}
                        placeholder="Ej. +52 55 1234 5678"
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>

                  <p className="mt-3 text-xs text-dash-muted">
                    Si este cliente nunca te ha escrito, al abrir su chat vas a ver un botón
                    &quot;Iniciar conversación&quot; en vez del cuadro de texto — así arranca la
                    plática sin que tengas que hacer nada desde tu WhatsApp normal.
                  </p>

                  <div className={`${MODAL_FOOTER_CLASS} mt-5`}>
                    <button
                      type="button"
                      onClick={handleClose}
                      disabled={loading}
                      className={MODAL_SECONDARY_CLASS}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSave()}
                      disabled={!canSave || loading}
                      className={MODAL_PRIMARY_CLASS}
                    >
                      {loading ? "Agregando..." : "Agregar y abrir chat"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className={MODAL_DESCRIPTION_CLASS}>
                    Escríbele por WhatsApp a alguien de tu equipo. Se usa el teléfono de su
                    perfil; el chat solo lo ven esa persona y tú.
                  </p>

                  <div className="mt-4 max-h-72 overflow-y-auto overscroll-contain">
                    {teamLoading && members.length === 0 ? (
                      <div className="flex justify-center py-6">
                        <span className={`${SPINNER_CLASS} size-5`} />
                      </div>
                    ) : members.length === 0 ? (
                      <p className="rounded-2xl border border-dash-line p-4 text-center text-sm text-dash-muted">
                        No hay nadie más en tu empresa todavía.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {members.map((member) => (
                          <li key={member.id}>
                            <button
                              type="button"
                              disabled={!member.canReceiveWhatsapp}
                              onClick={() =>
                                onCreated({
                                  target: { kind: "team", id: member.id },
                                  name: member.name,
                                  phone: member.phone,
                                })
                              }
                              className={OPTION_ROW_CLASS}
                            >
                              <DashAvatar name={member.name} tone="person" toneKey={member.id} size="md" />
                              <span className="flex min-w-0 flex-col gap-0.5">
                                <span className="truncate font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] text-dash-ink">
                                  {member.name}
                                </span>
                                <span
                                  className={
                                    member.canReceiveWhatsapp
                                      ? "font-k-mono text-[0.72rem] tabular-nums text-dash-muted"
                                      : "text-xs text-dash-muted"
                                  }
                                >
                                  {member.canReceiveWhatsapp
                                    ? member.phone
                                    : "Sin teléfono en su perfil"}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className={`${MODAL_FOOTER_CLASS} mt-5`}>
                    <button
                      type="button"
                      onClick={handleClose}
                      className={MODAL_SECONDARY_CLASS}
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              )}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
