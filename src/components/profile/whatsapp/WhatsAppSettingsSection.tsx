"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import FeatureBetaBadge from "kadesh/components/profile/sales/planes/FeatureBetaBadge";
import {
  INK_COUNT_BADGE_CLASS,
  META_CLASS,
  ON_INK_COUNT_BADGE_CLASS,
  PAGE_TITLE_CLASS,
  SECTION_TONE,
  SEGMENTED_SHELL_CLASS,
  segmentedButtonClass,
} from "./whatsappStyles";
import { WhatsAppChatsTab } from "./WhatsAppChatsTab";
import { WhatsAppConfigTab } from "./WhatsAppConfigTab";

type WhatsAppTab = "chats" | "config";

/** `&vista=configuracion` opens Configuración (links, reloads); anything else opens Chats. */
const CONFIG_VIEW = "configuracion";

export interface WhatsAppSettingsSectionProps {
  companyId: string | null;
  /** El plan actual de la empresa tiene WhatsApp marcado en beta. */
  beta?: boolean;
  /**
   * `whatsapp.configurar`: ve Configuración y puede conectar Meta.
   * Con solo `whatsapp.ver` entra a Chats (lo que el backend le deje ver).
   */
  canConfigure?: boolean;
}

/**
 * Contenedor de WhatsApp Business: "Chats" y, si hay permiso, "Configuración".
 * Siempre arranca en Chats: la configuración se hace una vez y el día a día son los mensajes.
 * Antes un admin caía en Configuración cada vez que entraba, aunque ya estuviera conectado.
 */
export function WhatsAppSettingsSection({
  companyId,
  beta = false,
  canConfigure = false,
}: WhatsAppSettingsSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [unreadCount, setUnreadCount] = useState(0);
  /** Conversations in the inbox (null until the list loads), for the mono meta under the title. */
  const [chatCount, setChatCount] = useState<number | null>(null);

  const requested: WhatsAppTab =
    searchParams.get("vista") === CONFIG_VIEW ? "config" : "chats";
  const activeTab: WhatsAppTab = canConfigure ? requested : "chats";

  const setTab = (next: WhatsAppTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "config") params.set("vista", CONFIG_VIEW);
    else params.delete("vista");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const tabs: Array<{ id: WhatsAppTab; label: string }> = canConfigure
    ? [
        { id: "chats", label: "Chats" },
        { id: "config", label: "Configuración" },
      ]
    : [{ id: "chats", label: "Chats" }];

  // Mono meta from what the inbox already loaded (no extra request); only on Chats.
  const meta =
    activeTab === "chats" && chatCount !== null
      ? [
          `${chatCount} ${chatCount === 1 ? "chat" : "chats"}`,
          unreadCount > 0 ? `${unreadCount} sin leer` : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (WhatsApp = green). */}
          <ToneIcon icon={WhatsappIcon} tone={SECTION_TONE} size="page" />
          <h2 className={PAGE_TITLE_CLASS}>WhatsApp Business</h2>
          {beta ? <FeatureBetaBadge /> : null}
        </div>
        {meta ? <p className={`${META_CLASS} mt-2.5 text-[0.7rem]`}>{meta}</p> : null}
      </div>

      {tabs.length > 1 ? (
        <div role="tablist" aria-label="WhatsApp Business" className={`${SEGMENTED_SHELL_CLASS} self-start`}>
          {tabs.map((item) => {
            const selected = item.id === activeTab;
            const badge = item.id === "chats" && unreadCount > 0 ? unreadCount : null;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(item.id)}
                className={`${segmentedButtonClass(selected)} min-w-24`}
              >
                {item.label}
                {badge ? (
                  <span className={selected ? ON_INK_COUNT_BADGE_CLASS : INK_COUNT_BADGE_CLASS}>
                    <span className="sr-only">, sin leer: </span>
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {activeTab === "chats" ? (
        <WhatsAppChatsTab
          companyId={companyId}
          canConfigure={canConfigure}
          onOpenConfig={() => setTab("config")}
          onUnreadChange={setUnreadCount}
          onConversationCountChange={setChatCount}
        />
      ) : (
        <WhatsAppConfigTab companyId={companyId} />
      )}
    </div>
  );
}
