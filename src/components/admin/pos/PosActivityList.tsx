"use client";

import { formatDateShort } from "kadesh/utils/format-date";
import { formatMoney } from "../ui";
import { centsToPesos } from "./constants";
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
        return (
          <li key={row.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm text-dash-ink [overflow-wrap:anywhere]">{row.summary}</p>
              <p className="mt-0.5 text-xs text-dash-muted">
                {onOpenBusiness && company ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenBusiness(company.id)}
                      className="cursor-pointer font-semibold text-orange-700 hover:underline dark:text-orange-400"
                    >
                      {company.name || "Empresa sin nombre"}
                    </button>
                    {" · "}
                  </>
                ) : null}
                {[row.staffName, formatDateShort(row.createdAt)].filter(Boolean).join(" · ")}
              </p>
            </div>
            {row.amountCents != null ? (
              <span className="shrink-0 text-sm font-semibold tabular-nums text-dash-ink">
                {formatMoney(centsToPesos(row.amountCents), "MXN")}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
