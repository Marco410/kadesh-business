"use client";

import type { IconSvgElement } from "@hugeicons/react";
import { ToneIcon } from "kadesh/components/app-shell";
import type { AppTone } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { STAT_LABEL_CLASS, STAT_VALUE_CLASS } from "./vendedoresStyles";

interface StatItemProps {
  label: string;
  value: number;
  icon: IconSvgElement;
  tone: AppTone;
  className?: string;
}

/** One cell of the seller stats strip: small tone tile + mono label, Inter Tight numeral. */
export default function StatItem({ label, value, icon, tone, className }: StatItemProps) {
  return (
    <div className={cn("flex min-w-0 flex-col px-3.5 py-3", className)}>
      <p className="flex min-w-0 items-center gap-1.5">
        <ToneIcon icon={icon} tone={tone} />
        <span className={STAT_LABEL_CLASS}>{label}</span>
      </p>
      {/* mt-auto: numerals stay aligned when a long label wraps to two lines. */}
      <p className={cn(STAT_VALUE_CLASS, "mt-auto pt-2")}>{value.toLocaleString("es-MX")}</p>
    </div>
  );
}
