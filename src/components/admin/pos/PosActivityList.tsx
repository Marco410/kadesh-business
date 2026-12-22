"use client";

import { DashAvatar } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { formatMoney } from "../ui";
import { centsToPesos } from "./constants";
import { INK_LINK_CLASS, MONO_META_CLASS } from "./posStyles";
import type { AdminPosActivityRow } from "./queries";

/** Movimientos de la bitácora del POS. Con `onOpenBusiness` muestra de qué negocio es cada uno. */
export default function PosActivityList({
  rows,
  onOpenBusiness,
}: {
  rows: AdminPosActivityRow[];
  onOpenBusiness?: (companyId: string) => void;
}) {
  return (
    <ul className="divide-y divide-dash-line">
      {rows.map((row) => {
        const company = row.company;
        const companyName = company?.name || "Empresa sin nombre";
        const showCompany = Boolean(onOpenBusiness && company);
        // Money out (refunds, withdrawals) reads in red; everything else in ink.
        const negative = row.amountCents != null && row.amountCents < 0;
        return (
          <li key={row.id} className="flex items-start gap-3 py-3">
            {showCompany && company ? (
              <DashAvatar name={companyName} tone="person" toneKey={company.id} size="sm" className="mt-0.5" />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-sm text-dash-ink [overflow-wrap:anywhere]">{row.summary}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-dash-muted">
                {showCompany && company && onOpenBusiness ? (
                  <button type="button" onClick={() => onOpenBusiness(company.id)} className={cn(INK_LINK_CLASS, "text-xs")}>
                    {companyName}
                  </button>
                ) : null}
                {row.staffName ? <span>{row.staffName}</span> : null}
                <span className={MONO_META_CLASS}>{formatDateShort(row.createdAt)}</span>
              </p>
            </div>
            {row.amountCents != null ? (
              <span
                className={cn(
                  "shrink-0 font-k-display text-sm font-semibold tabular-nums tracking-[-0.01em]",
                  negative ? "text-tint-red-fg" : "text-dash-ink",
                )}
              >
                {formatMoney(centsToPesos(row.amountCents), "MXN")}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
