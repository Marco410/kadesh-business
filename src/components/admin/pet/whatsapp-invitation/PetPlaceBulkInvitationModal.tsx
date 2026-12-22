"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { AdminButton } from "../../ui";
import { adminErrorText } from "../../errors";
import type { AdminPetPlaceRow } from "../../types";
import InvitationModalShell from "./InvitationModalShell";
import {
  SEND_PET_PLACE_WHATSAPP_INVITATION_MUTATION,
  type SendPetPlaceInvitationResponse,
} from "./queries";

type RowState =
  | { kind: "pending" }
  | { kind: "sending" }
  | { kind: "done"; success: boolean; message: string };

/**
 * «Enviar invitación a seleccionadas»: the same mutation as the single button, one vet at a
 * time (never in parallel), showing each result. Nothing is retried automatically.
 */
export default function PetPlaceBulkInvitationModal({
  places,
  onClose,
  onSendingChange,
  onFinished,
}: {
  /** `null` = closed. */
  places: AdminPetPlaceRow[] | null;
  onClose: () => void;
  onSendingChange: (placeId: string, sending: boolean) => void;
  onFinished: () => void;
}) {
  const [states, setStates] = useState<Record<string, RowState>>({});
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sendInvitation] = useMutation<SendPetPlaceInvitationResponse>(
    SEND_PET_PLACE_WHATSAPP_INVITATION_MUTATION,
  );

  const list = places ?? [];
  const sentCount = Object.values(states).filter((s) => s.kind === "done" && s.success).length;

  function setState(id: string, state: RowState) {
    setStates((prev) => ({ ...prev, [id]: state }));
  }

  function close() {
    if (running) return;
    setStates({});
    setFinished(false);
    onClose();
  }

  async function sendAll() {
    if (running || finished) return;
    setRunning(true);
    for (const place of list) {
      setState(place.id, { kind: "sending" });
      onSendingChange(place.id, true);
      try {
        const { data } = await sendInvitation({ variables: { petPlaceId: place.id } });
        const payload = data?.sendPetPlaceWhatsAppInvitation;
        setState(place.id, {
          kind: "done",
          success: Boolean(payload?.success),
          message: payload?.message ?? "No se pudo enviar.",
        });
      } catch (err) {
        setState(place.id, {
          kind: "done",
          success: false,
          message: adminErrorText(err, "No se pudo enviar."),
        });
      } finally {
        onSendingChange(place.id, false);
      }
    }
    setRunning(false);
    setFinished(true);
    onFinished();
  }

  return (
    <InvitationModalShell
      isOpen={places !== null}
      onClose={close}
      closeDisabled={running}
      title="Enviar invitación a seleccionadas"
      subtitle={
        finished
          ? `Enviadas ${sentCount} de ${list.length}.`
          : `Se enviará la plantilla a ${list.length} veterinaria${list.length === 1 ? "" : "s"}, una por una. Cada envío pasa su pipeline a «03 - Contactado».`
      }
      footer={
        finished ? (
          <AdminButton variant="dark" onClick={close}>Cerrar</AdminButton>
        ) : (
          <>
            <AdminButton variant="outline" onClick={close} disabled={running}>
              Cancelar
            </AdminButton>
            <AdminButton
              variant="dark"
              icon={WhatsappIcon}
              onClick={() => void sendAll()}
              disabled={running || list.length === 0}
            >
              {running ? "Enviando…" : "Enviar"}
            </AdminButton>
          </>
        )
      }
    >
      <ul className="flex flex-col divide-y divide-dash-line" aria-live="polite">
        {list.map((place) => {
          const state = states[place.id] ?? { kind: "pending" };
          return (
            <li key={place.id} className="flex items-start gap-3 py-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center">
                {state.kind === "sending" ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-dash-ink border-t-transparent" />
                ) : state.kind === "done" ? (
                  <HugeiconsIcon
                    icon={state.success ? Tick02Icon : Cancel01Icon}
                    size={18}
                    className={state.success ? "text-tint-green-fg" : "text-tint-red-fg"}
                  />
                ) : (
                  <span className="size-2 rounded-full bg-dash-line-strong" />
                )}
              </span>
              <div className="min-w-0">
                <p className="font-k-display font-semibold text-dash-ink break-words">{place.name}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    state.kind === "done" && !state.success
                      ? "text-tint-red-fg"
                      : "font-k-mono text-dash-muted"
                  }`}
                >
                  {state.kind === "done"
                    ? state.message
                    : state.kind === "sending"
                      ? "Enviando…"
                      : place.phone ?? "—"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </InvitationModalShell>
  );
}
