"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { DIAGNOSIS_SECTION_ID, HERO_CTA_ID, SERVICES_WHATSAPP_URL } from "./constants";
import ContactLink from "./ContactLink";

/**
 * Mobile-only WhatsApp bar. Hidden while the hero buttons or the contact section
 * are on screen, so it never repeats them nor covers the form.
 */
export default function StickyContactBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const targets = [HERO_CTA_ID, DIAGNOSIS_SECTION_ID]
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size === 0);
    });
    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-k-line bg-k-surface px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
      <ContactLink
        href={SERVICES_WHATSAPP_URL}
        placement="sticky"
        className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-k-accent font-k-display font-semibold text-[#141414]"
      >
        <HugeiconsIcon icon={WhatsappIcon} size={20} aria-hidden />
        Escríbeme por WhatsApp
      </ContactLink>
    </div>
  );
}
