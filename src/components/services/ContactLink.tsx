"use client";

import type { ReactNode } from "react";
import { trackFbq } from "kadesh/utils/facebook-pixel";

type Props = {
  href: string;
  /** Where on the page it was clicked (goes to the pixel event, no personal data). */
  placement: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
};

/** Plain link to WhatsApp that fires the Meta pixel `Contact` event. */
export default function ContactLink({ href, placement, children, className, ariaLabel }: Props) {
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      onClick={() => trackFbq("Contact", { content_name: "servicios", placement })}
      className={className}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
