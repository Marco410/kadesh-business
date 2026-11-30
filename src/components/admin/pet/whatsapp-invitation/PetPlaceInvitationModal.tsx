"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { AdminButton } from "../../ui";
import { adminErrorText } from "../../errors";
import type { AdminPetPlaceRow } from "../../types";
import InvitationModalShell from "./InvitationModalShell";
import {
  PET_PLACE_WHATSAPP_INVITATION_PREVIEW_QUERY,
  SEND_PET_PLACE_WHATSAPP_INVITATION_MUTATION,
  type PetPlaceInvitationPreviewResponse,
  type SendPetPlaceInvitationResponse,
} from "./queries";

/**
 * Confirmation before sending the WhatsApp invitation to one vet: name, +52 phone, the link it
 * will receive and a preview of the approved template (from Meta, via the backend).
 */
export default function PetPlaceInvitationModal({
  place,
  onClose,
  onSendingChange,
  onSent,
}: {
  place: AdminPetPlaceRow | null;
  onClose: () => void;
  /** Lets the table disable this vet's button while the request is in flight. */
  onSendingChange: (placeId: string, sending: boolean) => void;
  onSent: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const { data, loading, error } = useQuery<PetPlaceInvitationPreviewResponse>(
    PET_PLACE_WHATSAPP_INVITATION_PREVIEW_QUERY,
    {
      variables: { petPlaceId: place?.id },
      skip: !place,
      fetchPolicy: "network-only",
    },
  );
  const [sendInvitation] = useMutation<SendPetPlaceInvitationResponse>(
    SEND_PET_PLACE_WHATSAPP_INVITATION_MUTATION,
  );

  const preview = data?.petPlaceWhatsAppInvitationPreview ?? null;
  const blocked = preview?.blockedReason ?? null;
  const canSend = Boolean(preview?.success && !blocked && !loading && !sending);

  function close() {
    if (sending) return;
    setSendError(null);
    onClose();
  }

  async function send() {
    if (!place || !canSend) return;
    setSending(true);
    setSendError(null);
    onSendingChange(place.id, true);
    try {
      const { data: result } = await sendInvitation({ variables: { petPlaceId: place.id } });
      const payload = result?.sendPetPlaceWhatsAppInvitation;
      if (!payload?.success) {
        setSendError(payload?.message ?? "No se pudo enviar la invitación.");
        return;
      }
      sileo.success({
        title: "Invitación enviada",
        description: `${place.name} · pipeline en «03 - Contactado»`,
      });
      onSent();
      onClose();
    } catch (err) {
      setSendError(adminErrorText(err, "No se pudo enviar la invitación."));
    } finally {
      setSending(false);
      onSendingChange(place.id, false);
    }
  }

  return (
    <InvitationModalShell
      isOpen={Boolean(place)}
      onClose={close}
      closeDisabled={sending}
      title="Enviar invitación por WhatsApp"
      subtitle="Plantilla «invitacion_reclamar_veterinaria» desde el número de WhatsApp Business del panel."
      footer={
        <>
          <AdminButton variant="outline" onClick={close} disabled={sending}>
            Cancelar
          </AdminButton>
          <AdminButton icon={WhatsappIcon} onClick={() => void send()} disabled={!canSend}>
            {sending ? "Enviando…" : "Enviar"}
          </AdminButton>
        </>
      }
    >
      {loading && !preview ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <div className="h-5 w-2/3 rounded-lg dash-shimmer" />
          <div className="h-5 w-1/2 rounded-lg dash-shimmer" />
          <div className="h-40 w-full rounded-2xl dash-shimmer" />
        </div>
      ) : error ? (
        <p className="text-sm text-red-700 dark:text-red-400">
          {adminErrorText(error, "No se pudo cargar la vista previa.")}
        </p>
      ) : preview ? (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
            <dt className="text-dash-muted">Clínica</dt>
            <dd className="font-semibold text-dash-ink break-words">
              {preview.placeName ?? place?.name}
            </dd>
            <dt className="text-dash-muted">Teléfono</dt>
            <dd className="text-dash-ink tabular-nums">
              {preview.phoneE164 ?? <span className="text-red-700 dark:text-red-400">No válido</span>}
            </dd>
            <dt className="text-dash-muted">Link</dt>
            <dd className="text-dash-ink break-all">
              {preview.link ? (
                <a
                  href={preview.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-600 underline-offset-2 hover:underline dark:text-orange-400"
                >
                  {preview.link}
                </a>
              ) : (
                "—"
              )}
            </dd>
          </dl>

          {blocked || !preview.success ? (
            <p
              role="alert"
              className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
            >
              {blocked ?? preview.message}
            </p>
          ) : null}

          <figure className="rounded-2xl bg-[#e7ddd3] p-3 dark:bg-[#0b141a]">
            <figcaption className="sr-only">Vista previa del mensaje</figcaption>
            <div className="max-w-sm rounded-xl bg-white p-1.5 shadow-sm dark:bg-[#1f2c33]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static image on Kadesh's CDN */}
              <img
                src={preview.imageUrl}
                alt="Imagen de la invitación"
                className="w-full rounded-lg object-cover"
              />
              <p className="whitespace-pre-wrap px-1.5 pt-2 pb-1 text-sm text-[#111b21] dark:text-[#e9edef]">
                {preview.body ?? "No se pudo leer el texto de la plantilla en Meta."}
              </p>
              {preview.buttons.length > 0 ? (
                <div className="mt-1 grid grid-cols-1 divide-y divide-black/10 border-t border-black/10 text-center text-sm font-medium text-[#00a5f4] dark:divide-white/10 dark:border-white/10">
                  {preview.buttons.map((label, index) => (
                    <span key={`${index}-${label}`} className="py-2">
                      {label}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </figure>

          {sendError ? (
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {sendError}
            </p>
          ) : null}
        </div>
      ) : null}
    </InvitationModalShell>
  );
}
