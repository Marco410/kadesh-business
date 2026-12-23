import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { Container } from "kadesh/components/brand";
import { Routes } from "kadesh/core/routes";
import { currentYearMx } from "kadesh/utils/format-date";
import { SERVICES_CONTACT, SERVICES_WHATSAPP_URL, SIGNATURE, TOP_ID } from "./constants";
import ContactLink from "./ContactLink";

/**
 * Own header and footer of /servicios. The site's `BrandNavigation` and `Footer` belong to
 * Kadesh Negocios (prices, trial, login, blog) and must not be used here: ad visitors came for
 * custom development. Nothing in this file links to a Negocios page except the privacy notice.
 */
export function ServicesHeader() {
  return (
    <div className="fixed inset-x-0 top-3 z-50">
      <Container>
        <div className="flex items-center justify-between gap-3 rounded-full border border-k-line bg-[color-mix(in_srgb,var(--k-surface)_88%,transparent)] py-1.5 pl-4 pr-1.5 backdrop-blur-[14px] sm:pl-5">
          <a href={`#${TOP_ID}`} aria-label="Kadesh, ir al principio" className="flex items-center gap-2">
            <Image
              src="/logo.png"
              alt=""
              width={28}
              height={28}
              className="size-7 object-contain invert dark:invert-0"
              priority
            />
            <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">Kadesh</span>
            <span className="hidden border-l border-k-line pl-3 text-sm text-k-ink-body sm:block">
              Sistemas a la medida
            </span>
          </a>
          <div className="flex items-center gap-1.5">
            <ContactLink
              href={SERVICES_WHATSAPP_URL}
              placement="header"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-k-ink px-4.5 font-k-display text-[0.95rem] font-semibold text-k-on-ink"
            >
              <HugeiconsIcon icon={WhatsappIcon} size={18} aria-hidden />
              WhatsApp
            </ContactLink>
          </div>
        </div>
      </Container>
    </div>
  );
}

export function ServicesFooter() {
  const linkClass = "underline-offset-4 hover:text-white hover:underline";
  return (
    <footer className="bg-[#141414] pb-28 pt-12 text-[#cfccc8] md:pb-12 dark:bg-[#0a0a0a]">
      <Container className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-[#f4f2ef]">Kadesh</p>
          <p className="mt-2 text-sm leading-relaxed">
            Sistemas a la medida, apps y páginas web.
            <br />
            {SIGNATURE.name} · Morelia, Michoacán
          </p>
        </div>
        <ul className="flex flex-col gap-2 text-sm md:items-end">
          <li>
            <ContactLink href={SERVICES_WHATSAPP_URL} placement="footer" className={linkClass}>
              WhatsApp
            </ContactLink>
          </li>
          <li>
            <a href={`mailto:${SERVICES_CONTACT.email}`} className={linkClass}>
              {SERVICES_CONTACT.email}
            </a>
          </li>
          <li>
            {/* New tab: the notice is shared with the rest of the site and carries its menu. */}
            <a href={Routes.privacy} target="_blank" rel="noopener" className={linkClass}>
              Aviso de privacidad
            </a>
          </li>
          <li className="text-[#9a9793]">
            © <span suppressHydrationWarning>{currentYearMx()}</span> Kadesh
          </li>
        </ul>
      </Container>
    </footer>
  );
}
