"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import FeatureBetaBadge from "kadesh/components/profile/sales/planes/FeatureBetaBadge";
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

  return (
    <div className="flex flex-col gap-4">
      {beta && activeTab === "chats" ? (
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold text-dash-ink">
            WhatsApp Business
          </h2>
          <FeatureBetaBadge />
        </div>
      ) : null}
      {tabs.length > 1 ? (
        <div
          role="tablist"
          aria-label="WhatsApp Business"
          className="inline-flex self-start rounded-xl bg-dash-surface-2 p-1"
        >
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
                className={`inline-flex h-10 min-w-28 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                  selected
                    ? "bg-white text-dash-ink shadow-sm dark:bg-[#3a3a3a]"
                    : "text-dash-muted hover:text-dash-ink"
                }`}
              >
                {item.label}
                {badge ? (
                  <span className="min-w-5 rounded-full bg-emerald-500 px-1.5 text-center text-[11px] font-semibold leading-5 text-white tabular-nums">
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
        />
      ) : (
        <WhatsAppConfigTab companyId={companyId} beta={beta} />
      )}
    </div>
  );
}
