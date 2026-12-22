"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  Mail01Icon,
  CallIcon,
  Chart01Icon,
  Calendar03Icon,
  FileAttachmentIcon,
  Task01Icon,
  PercentCircleIcon,
  CheckmarkBadge01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { DashAvatar, ToneIcon } from "kadesh/components/app-shell";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import type { VendedorWithStats } from "./queries";
import StatItem from "./StatItem";
import {
  COMMISSION_VALUE_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
  METRIC_TONE,
  SELLER_CARD_CLASS,
  SELLER_CONTACT_CLASS,
  SELLER_NAME_CLASS,
  STAT_STRIP_CLASS,
  TONE_BADGE_CLASS,
} from "./vendedoresStyles";

function formatName(
  name: string,
  lastName: string | null,
  secondLastName: string | null
): string {
  return [name, lastName, secondLastName].filter(Boolean).join(" ");
}

interface VendedorCardProps {
  vendedor: VendedorWithStats;
  onViewDetail: (vendedorId: string) => void;
}

export default function VendedorCard({ vendedor: v, onViewDetail }: VendedorCardProps) {
  const fullName = formatName(v.name, v.lastName, v.secondLastName);
  return (
    <article className={SELLER_CARD_CLASS}>
      <div className="flex items-start gap-3">
        {/* Same tone the seller has on every screen (hash of the user id). */}
        <DashAvatar name={fullName || "?"} size="md" tone="person" toneKey={v.id} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={cn(SELLER_NAME_CLASS, "pt-0.5")}>{fullName}</p>
            {v.salesPersonVerified && (
              <span className={cn(TONE_BADGE_CLASS, TONE_TILE_CLASS.green)}>
                <HugeiconsIcon icon={CheckmarkBadge01Icon} size={13} strokeWidth={2} />
                Verificado
              </span>
            )}
          </div>
          {(v.email || v.phone) && (
            <div className="mt-1.5 space-y-1">
              {v.email && (
                <a href={`mailto:${v.email}`} className={SELLER_CONTACT_CLASS}>
                  <HugeiconsIcon icon={Mail01Icon} size={13} className="shrink-0" />
                  <span className="truncate">{v.email}</span>
                </a>
              )}
              {v.phone && (
                <a href={`tel:${v.phone}`} className={SELLER_CONTACT_CLASS}>
                  <HugeiconsIcon icon={CallIcon} size={13} className="shrink-0" />
                  <span className="truncate">{v.phone}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={cn(STAT_STRIP_CLASS, "mt-4")}>
        <StatItem
          label="Leads asignados"
          value={v.businessLeadsAssignedCount ?? 0}
          icon={Chart01Icon}
          tone={METRIC_TONE.leads}
          className="border-r border-b border-dash-line"
        />
        <StatItem
          label="Actividades"
          value={v.salesActivitiesCount ?? 0}
          icon={Calendar03Icon}
          tone={METRIC_TONE.activities}
          className="border-b border-dash-line"
        />
        <StatItem
          label="Propuestas"
          value={v.proposalsCount ?? 0}
          icon={FileAttachmentIcon}
          tone={METRIC_TONE.proposals}
          className="border-r border-dash-line"
        />
        <StatItem
          label="Seguimientos"
          value={v.followUpTasksCount ?? 0}
          icon={Task01Icon}
          tone={METRIC_TONE.followUps}
        />
      </div>

      {v.salesComission != null && (
        <p className="mt-3 flex items-center justify-between gap-2 px-1">
          <span className="flex items-center gap-1.5">
            <ToneIcon icon={PercentCircleIcon} tone={METRIC_TONE.commission} />
            <span className={cn(META_CLASS, "text-[0.62rem]")}>Comisión</span>
          </span>
          <span className={COMMISSION_VALUE_CLASS}>{v.salesComission}%</span>
        </p>
      )}

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => onViewDetail(v.id)}
          className={cn(GHOST_PILL_CLASS, "h-10 w-full text-sm")}
        >
          <HugeiconsIcon icon={ViewIcon} size={17} strokeWidth={1.8} />
          Ver detalles
        </button>
      </div>
    </article>
  );
}
