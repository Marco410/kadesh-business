"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { PillButton, type PillButtonVariant } from "kadesh/components/brand";
import { trackFbq } from "kadesh/utils/facebook-pixel";
import { SERVICES_WHATSAPP_URL } from "./constants";

type Props = {
  label: string;
  /** Where on the page it was clicked (goes to the pixel event, no personal data). */
  placement: string;
  /** `ghost` next to the main action; `ghost-on-dark` on the closing band; `accent` when it is the only action. */
  variant?: PillButtonVariant;
  className?: string;
};

/** Opens wa.me with the services message and fires the Meta pixel `Contact` event. */
export default function ServicesWhatsAppButton({ label, placement, variant = "ghost", className = "" }: Props) {
  return (
    <PillButton
      href={SERVICES_WHATSAPP_URL}
      external
      variant={variant}
      arrow={variant === "accent"}
      fullWidthOnPhone
      onClick={() => trackFbq("Contact", { content_name: "servicios", placement })}
      className={className}
    >
      <span className="inline-flex items-center gap-2">
        <HugeiconsIcon icon={WhatsappIcon} size={20} aria-hidden />
        {label}
      </span>
    </PillButton>
  );
}
