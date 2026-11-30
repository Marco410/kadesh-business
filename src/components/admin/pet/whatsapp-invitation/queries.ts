import { gql } from "@apollo/client";

/** One request per click; the bulk action calls it once per vet, one at a time. */
export const SEND_PET_PLACE_WHATSAPP_INVITATION_MUTATION = gql`
  mutation SendPetPlaceWhatsAppInvitation($petPlaceId: ID!) {
    sendPetPlaceWhatsAppInvitation(petPlaceId: $petPlaceId) {
      success
      message
      sentAt
      wamid
    }
  }
`;

/** Only when the confirmation modal opens (one vet). Reads the approved template from Meta. */
export const PET_PLACE_WHATSAPP_INVITATION_PREVIEW_QUERY = gql`
  query PetPlaceWhatsAppInvitationPreview($petPlaceId: ID!) {
    petPlaceWhatsAppInvitationPreview(petPlaceId: $petPlaceId) {
      success
      message
      blockedReason
      placeName
      phoneE164
      link
      imageUrl
      body
      buttons
    }
  }
`;

export type PetPlaceInvitationResult = {
  success: boolean;
  message: string;
  sentAt: string | null;
  wamid: string | null;
};

export type SendPetPlaceInvitationResponse = {
  sendPetPlaceWhatsAppInvitation: PetPlaceInvitationResult;
};

export type PetPlaceInvitationPreview = {
  success: boolean;
  message: string;
  blockedReason: string | null;
  placeName: string | null;
  phoneE164: string | null;
  link: string | null;
  imageUrl: string;
  body: string | null;
  /** Button labels of the approved template, in order. */
  buttons: string[];
};

export type PetPlaceInvitationPreviewResponse = {
  petPlaceWhatsAppInvitationPreview: PetPlaceInvitationPreview;
};
