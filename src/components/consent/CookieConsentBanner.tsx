"use client";

import { createPortal } from "react-dom";
import { useIsClient } from "kadesh/utils/useIsClient";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { CookieIcon } from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { useCookieConsent } from "./CookieConsentContext";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]";

const PILL = `inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full px-5 font-k-display text-sm font-semibold tracking-[-0.01em] transition-[border-color,opacity,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none ${FOCUS_RING}`;

export function CookieConsentBanner() {
  const { status, accept, reject } = useCookieConsent();
  const mounted = useIsClient();
  const pathname = usePathname();

  if (!mounted || status !== "pending") return null;

  // The services landing has its own notice, apart from the Kadesh Negocios one.
  const privacyHref = pathname?.startsWith(Routes.servicios) ? Routes.serviciosPrivacy : Routes.privacy;

  // Brand v2 (2026-12-22): full-width bottom sheet on phones (above the floating WhatsApp
  // button, which it covers completely until a choice is made), compact card bottom-left from
  // `sm`, so it never sits on the WhatsApp button at the bottom right. No orange: «Aceptar» ink.
  const banner = (
    <div
      role="dialog"
      data-cookie-banner
      aria-live="polite"
      aria-label="Consentimiento de cookies"
      className="fixed inset-x-0 bottom-0 z-[60] rounded-t-[20px] border border-b-0 border-dash-line bg-dash-surface px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] font-dash shadow-[0_-12px_40px_-16px_rgba(0,0,0,0.25)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[26rem] sm:rounded-[20px] sm:border-b sm:p-5 sm:shadow-[0_18px_48px_-20px_rgba(0,0,0,0.3)]"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-dash-surface-2 text-dash-ink"
        >
          <HugeiconsIcon icon={CookieIcon} size={18} strokeWidth={1.8} />
        </span>
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-dash-soft">
          Usamos cookies para analizar el uso del sitio y mejorar tu
          experiencia.{" "}
          <Link
            href={privacyHref}
            className={`rounded-sm text-dash-ink underline decoration-dash-line-strong underline-offset-2 transition-colors hover:decoration-dash-ink ${FOCUS_RING}`}
          >
            Conoce nuestra política de privacidad
          </Link>
          .
        </p>
      </div>
      <div className="mt-4 flex items-center gap-2.5 sm:justify-end">
        <button
          type="button"
          onClick={reject}
          className={`${PILL} flex-1 border-[1.5px] border-dash-line-strong bg-dash-surface text-dash-ink hover:border-dash-ink sm:flex-none`}
        >
          Rechazar
        </button>
        <button
          type="button"
          onClick={accept}
          className={`${PILL} flex-1 bg-dash-ink text-dash-on-ink hover:opacity-90 sm:flex-none`}
        >
          Aceptar
        </button>
      </div>
    </div>
  );

  return createPortal(banner, document.body);
}
