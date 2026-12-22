"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserIcon, Calendar03Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import VendedoresCalendarioTab from "./VendedoresCalendarioTab";
import VendedoresListTab, { type VendedoresListSummary } from "./VendedoresListTab";
import {
  META_CLASS,
  PAGE_TITLE_CLASS,
  SECTION_TONE,
  SEGMENTED_SHELL_CLASS,
  segmentedButtonClass,
} from "./vendedoresStyles";

const VENDEDORES_TABS = ["vendedores", "calendario"] as const;
type VendedoresTab = (typeof VENDEDORES_TABS)[number];

interface VendedoresSectionProps {
  userId: string;
}

/** Mono meta under the title, from the list already loaded (no extra request). */
function headerMeta(summary: VendedoresListSummary | null): string | null {
  if (!summary) return null;
  const { total, shown, verified } = summary;
  const count =
    shown !== total
      ? `${shown} de ${total} vendedores`
      : `${total} ${total === 1 ? "vendedor" : "vendedores"}`;
  return verified > 0
    ? `${count} · ${verified} ${verified === 1 ? "verificado" : "verificados"}`
    : count;
}

export default function VendedoresSection({ userId }: VendedoresSectionProps) {
  const [activeTab, setActiveTab] = useState<VendedoresTab>("vendedores");
  const [summary, setSummary] = useState<VendedoresListSummary | null>(null);
  const meta = headerMeta(summary);

  return (
    <div className="min-w-0 space-y-6">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Vendedores = blue). */}
          <ToneIcon icon={UserGroupIcon} tone={SECTION_TONE} size="page" />
          <h2 className={PAGE_TITLE_CLASS}>Vendedores</h2>
        </div>
        {meta ? <p className={`${META_CLASS} mt-2.5 text-[0.7rem]`}>{meta}</p> : null}
      </div>

      <div className={SEGMENTED_SHELL_CLASS} role="tablist" aria-label="Vista de vendedores">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "vendedores"}
          onClick={() => setActiveTab("vendedores")}
          className={segmentedButtonClass(activeTab === "vendedores")}
        >
          <HugeiconsIcon icon={UserIcon} size={17} strokeWidth={1.8} />
          Vendedores
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "calendario"}
          onClick={() => setActiveTab("calendario")}
          className={segmentedButtonClass(activeTab === "calendario")}
        >
          <HugeiconsIcon icon={Calendar03Icon} size={17} strokeWidth={1.8} />
          Calendario
        </button>
      </div>

      {activeTab === "calendario" ? (
        <VendedoresCalendarioTab userId={userId} />
      ) : (
        <VendedoresListTab userId={userId} onSummaryChange={setSummary} />
      )}
    </div>
  );
}
