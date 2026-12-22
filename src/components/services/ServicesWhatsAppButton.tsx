"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { trackFbq } from "kadesh/utils/facebook-pixel";
import { SERVICES_WHATSAPP_URL } from "./constants";

type Props = {
  label: string;
  /** Full button classes (shape, color, size) from the place it sits on. */
  className: string;
  /** Where on the page it was clicked (goes to the pixel event, no personal data). */
  placement: string;
};

/** Opens wa.me with the services message and fires the Meta pixel `Contact` event. */
export default function ServicesWhatsAppButton({ label, className, placement }: Props) {
  return (
    <a
      href={SERVICES_WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackFbq("Contact", { content_name: "servicios", placement })}
      className={className}
    >
      <HugeiconsIcon icon={WhatsappIcon} size={20} aria-hidden />
      {label}
    </a>
  );
}
