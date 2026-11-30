"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DASH_EASE } from "kadesh/components/app-shell";

/** Same sheet/dialog look as `AdminPetPlaceReviewModal`: bottom sheet on phones, centered on sm+. */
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
              className="bg-dash-surface rounded-t-3xl sm:rounded-3xl shadow-dash-lift font-dash text-dash-ink w-full max-w-xl max-h-[92vh] flex flex-col pointer-events-auto border border-dash-line"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-4 border-b border-dash-line flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-dash-ink">{title}</h3>
                  {subtitle ? <p className="text-sm text-dash-muted mt-1">{subtitle}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={close}
                  disabled={closeDisabled}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-2xl leading-none text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Cerrar"
                >
                  ×
                </button>
              </div>
              <div className="px-4 sm:px-6 py-4 overflow-y-auto">{children}</div>
              <div className="px-4 sm:px-6 py-4 border-t border-dash-line flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                {footer}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
