"use client";

import { useEffect, useId, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  AlertCircleIcon,
  Cancel01Icon,
  InformationCircleIcon,
} from '@hugeicons/core-free-icons';
import { TONE_TILE_CLASS, type AppTone } from 'kadesh/components/app-shell/tones';

type ConfirmColor = 'red' | 'orange' | 'blue';

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]';

const BUTTON_BASE = `inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full px-5 font-k-display text-sm font-semibold tracking-[-0.01em] transition-[background-color,border-color,opacity,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none sm:h-10 sm:w-auto ${FOCUS_RING}`;

/**
 * Brand v2 (2026-12-22): `confirmButtonColor` keeps its v1 values but now names an intent.
 * red = danger (red tile, solid red confirm); orange = warning (amber tile, ink confirm);
 * blue = info (gray tile, ink confirm). The strong orange is never used here: it is reserved
 * for the one primary action of the screen behind the dialog.
 */
const CONFIRM_INTENT: Record<ConfirmColor, { tone: AppTone; icon: typeof Alert02Icon; button: string }> = {
  red: {
    tone: 'red',
    icon: Alert02Icon,
    button: 'bg-[#b91c1c] text-white hover:bg-[#a51919] dark:bg-[#dc2626] dark:hover:bg-[#c92222]',
  },
  orange: {
    tone: 'amber',
    icon: AlertCircleIcon,
    button: 'bg-dash-ink text-dash-on-ink hover:opacity-90',
  },
  blue: {
    tone: 'gray',
    icon: InformationCircleIcon,
    button: 'bg-dash-ink text-dash-on-ink hover:opacity-90',
  },
};

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  confirmButtonColor?: ConfirmColor;
  stackedOverModal?: boolean;
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  isLoading = false,
  confirmButtonColor = 'red',
  stackedOverModal = false,
}: ConfirmModalProps) {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  // Like the browser's confirm(): Escape cancels and the focus starts on a button, so the keyboard
  // and screen readers land in the dialog (the panel's DashModal does this on its own).
  const closeRef = useRef(onClose);
  const busyRef = useRef(isLoading);
  useEffect(() => {
    closeRef.current = onClose;
    busyRef.current = isLoading;
  });
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => (cancelRef.current ?? confirmRef.current)?.focus(), 0);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyRef.current) {
        event.stopPropagation();
        closeRef.current();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey, true);
      previous?.focus?.();
    };
  }, [isOpen]);
  const backdropZ = stackedOverModal ? 'z-[140]' : 'z-50';
  const dialogZ = stackedOverModal ? 'z-[145]' : 'z-[60]';
  const intent = CONFIRM_INTENT[confirmButtonColor];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 bg-[rgba(0,0,0,0.45)] ${backdropZ}`}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className={`pointer-events-none fixed inset-0 flex items-end justify-center sm:items-center sm:p-4 ${dialogZ}`}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={messageId}
              className="pointer-events-auto w-full rounded-t-[24px] border border-b-0 border-dash-line bg-dash-surface px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] font-dash shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] sm:max-w-md sm:rounded-[24px] sm:border-b sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONE_TILE_CLASS[intent.tone]}`}
                >
                  <HugeiconsIcon icon={intent.icon} size={20} strokeWidth={1.8} />
                </span>
                <h3
                  id={titleId}
                  className="min-w-0 flex-1 self-center font-k-display text-lg font-bold leading-tight tracking-[-0.015em] text-pretty text-dash-ink sm:text-xl"
                >
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className={`-mr-1.5 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-surface-2 hover:text-dash-ink disabled:opacity-50 ${FOCUS_RING}`}
                  disabled={isLoading}
                  aria-label="Cerrar"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2} />
                </button>
              </div>
              <p id={messageId} className="mt-3 text-[0.95rem] leading-relaxed text-pretty text-dash-muted sm:pl-[3.375rem]">
                {message}
              </p>
              <div className={`mt-6 flex flex-col-reverse gap-2.5 sm:flex-row ${cancelText ? 'sm:justify-end' : 'sm:justify-center'}`}>
                {cancelText && (
                  <button
                    ref={cancelRef}
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                    className={`${BUTTON_BASE} border-[1.5px] border-dash-line-strong bg-dash-surface text-dash-ink hover:border-dash-ink`}
                  >
                    {cancelText}
                  </button>
                )}
                <button
                  ref={confirmRef}
                  type="button"
                  onClick={onConfirm}
                  disabled={isLoading}
                  className={`${BUTTON_BASE} ${intent.button}`}
                >
                  {isLoading ? 'Procesando...' : confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
