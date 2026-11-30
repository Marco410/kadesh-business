import { formatShortDateMx } from "kadesh/utils/format-date";
import { PET_PLACE_CLAIM_STATUS } from "../../constants";
import type { AdminPetPlaceRow } from "../../types";

/**
 * Why the invitation button is disabled for this vet, or `null`. Same rules as
 * `invitationBlockReason` in kadesh-back (`utils/pet/petPlaceInvitation.ts`): change both together.
 * The backend checks again on send; this only drives the button and its tooltip.
 */
export function invitationBlockReason(place: AdminPetPlaceRow): string | null {
  if (!place.phone?.trim()) return "Sin teléfono: no se puede invitar por WhatsApp";
  if (place.verified || place.claimStatus === PET_PLACE_CLAIM_STATUS.VERIFIED) {
    return "Ya está verificada";
  }
  if (place.claimStatus === PET_PLACE_CLAIM_STATUS.PENDING) return "Ya está reclamada (en revisión)";
  if (place.whatsappInvitationDeclinedAt) return "No le interesa: respondió «No me interesa»";
  if (place.whatsappInvitationSentAt) {
    return `Invitación ya enviada el ${formatShortDateMx(place.whatsappInvitationSentAt)}`;
  }
  if (!place.slug?.trim()) return "La ficha no tiene URL (slug)";
  return null;
}
