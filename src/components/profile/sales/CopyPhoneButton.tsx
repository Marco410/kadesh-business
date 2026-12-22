"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon, Copy01Icon } from "@hugeicons/core-free-icons";
import { MINI_ICON_BUTTON_CLASS } from "./clientesStyles";

/** Copia el teléfono visible. El estado de “copiado” vive en cada botón. */
export function CopyPhoneButton({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={`${MINI_ICON_BUTTON_CLASS} text-dash-muted hover:bg-dash-surface-2 hover:text-dash-ink`}
      aria-label={copied ? "Teléfono copiado" : "Copiar teléfono"}
      title={copied ? "Copiado" : "Copiar teléfono"}
    >
      <HugeiconsIcon
        icon={copied ? CheckmarkCircle01Icon : Copy01Icon}
        className={`size-[15px] ${copied ? "text-[#1f8f4e] dark:text-[#3ecf7a]" : ""}`}
      />
    </button>
  );
}
