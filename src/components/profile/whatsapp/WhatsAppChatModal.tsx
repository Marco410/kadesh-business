"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { ModalPortal } from "kadesh/components/shared";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell";
import WhatsAppChatPanel from "./WhatsAppChatPanel";
import WindowStatePill from "./WindowStatePill";
import {
  MODAL_TITLE_CLASS,
  ROUND_ICON_BUTTON_CLASS,
  SECTION_TONE,
  type WindowState,
} from "./whatsappStyles";

export interface WhatsAppChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string;
  leadName?: string;
}

/**
 * Chat of one client (Clientes table and lead detail). Same frame as the lead-detail modals:
 * bottom sheet on phones, 24px card from `sm`; green WhatsApp tile and the 24 h window pill.
 */
export default function WhatsAppChatModal({
  isOpen,
  onClose,
  leadId,
  leadName,
}: WhatsAppChatModalProps) {
  const [windowState, setWindowState] = useState<WindowState | null>(null);
  return (
    <ModalPortal>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div data-body-scroll-lock
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] bg-black/45"
              onClick={onClose}
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-center pt-[max(1rem,env(safe-area-inset-top))] sm:items-center sm:p-4"
            >
              <div
                className="pointer-events-auto flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-[24px] border border-b-0 border-dash-line bg-dash-surface pb-[env(safe-area-inset-bottom)] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] sm:h-[min(90vh,820px)] sm:max-w-3xl sm:rounded-[24px] sm:border-b sm:pb-0"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="whatsapp-chat-modal-title"
              >
                <div className="flex items-center gap-3 border-b border-dash-line px-4 py-3.5 sm:px-6 sm:py-4">
                  <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl ${TONE_TILE_CLASS[SECTION_TONE]}`}>
                    <HugeiconsIcon icon={WhatsappIcon} size={18} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 id="whatsapp-chat-modal-title" className={`${MODAL_TITLE_CLASS} truncate`}>
                      WhatsApp{leadName ? ` — ${leadName}` : ""}
                    </h3>
                    {windowState ? (
                      <div className="mt-1">
                        <WindowStatePill state={windowState} />
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className={`${ROUND_ICON_BUTTON_CLASS} -mr-1.5`}
                    aria-label="Cerrar"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={18} />
                  </button>
                </div>

                <WhatsAppChatPanel
                  target={{ kind: "lead", id: leadId }}
                  active={isOpen}
                  className="min-h-0 flex-1"
                  onWindowStateChange={setWindowState}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </ModalPortal>
  );
}
