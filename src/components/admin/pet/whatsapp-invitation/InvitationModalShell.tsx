"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { DASH_EASE, ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { MODAL_CLOSE_CLASS, MODAL_TITLE_CLASS } from "../../contentStyles";

/**
 * Same sheet/dialog look as `AdminModal` (brand v2): bottom sheet on phones, centered on sm+,
 * green WhatsApp tile next to the title, close icon, footer split by a hairline.
 */
export default function InvitationModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  closeDisabled = false,
  footer,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** While sending, closing is blocked so the result is not lost. */
  closeDisabled?: boolean;
  footer: ReactNode;
  children: ReactNode;
}) {
  const close = () => {
    if (!closeDisabled) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50"
            onClick={close}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.3, ease: DASH_EASE }}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="pointer-events-auto flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-dash-line bg-dash-surface font-dash text-dash-ink shadow-dash-lift sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-dash-line px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-start gap-3">
                  <ToneIcon icon={WhatsappIcon} tone="green" className="mt-0.5 size-9 rounded-[12px]" />
                  <div className="min-w-0">
                    <h3 className={cn(MODAL_TITLE_CLASS, "text-lg")}>{title}</h3>
                    {subtitle ? <p className="mt-1 text-sm text-dash-muted">{subtitle}</p> : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={close}
                  disabled={closeDisabled}
                  className={cn(MODAL_CLOSE_CLASS, "disabled:cursor-not-allowed disabled:opacity-40")}
                  aria-label="Cerrar"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
              <div className="flex flex-col-reverse gap-2 border-t border-dash-line px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
                {footer}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
