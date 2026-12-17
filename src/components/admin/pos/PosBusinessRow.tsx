"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { CashierIcon } from "@hugeicons/core-free-icons";
import { formatDateShort } from "kadesh/utils/format-date";
import { AdminStatusBadge, formatMoney, formatPlanFrequency } from "../ui";
import { POS_APP_STATUS, POS_APP_STATUS_LABELS, POS_APP_STATUS_TONE, effectivePosStatus, isTrialWithPlan } from "./constants";
import type { AdminPosApp } from "./queries";

/** Lo que sigue para el negocio: cuándo vence, se renueva o termina. */
export function posDeadline(app: AdminPosApp, now: number): string | null {
  const expired = effectivePosStatus(app, now) === POS_APP_STATUS.READ_ONLY;
  const day = (value: string) => formatDateShort(value, false);
  switch (app.status) {
    case POS_APP_STATUS.TRIAL:
      return app.trialEndsAt ? `${expired ? "Su prueba venció" : "Prueba hasta"} el ${day(app.trialEndsAt)}` : "Prueba sin fecha de fin";
    case POS_APP_STATUS.GRACE:
      return app.graceEndsAt ? `${expired ? "Dejó de vender" : "Puede vender hasta"} el ${day(app.graceEndsAt)}` : null;
    case POS_APP_STATUS.ACTIVE:
      if (!app.stripeSubscriptionId) return "Activo sin cobro";
      if (isTrialWithPlan(app, now) && app.trialEndsAt) {
        return app.cancelAtPeriodEnd
          ? `Prueba hasta el ${day(app.trialEndsAt)}; canceló y no se cobrará`
          : `Prueba hasta el ${day(app.trialEndsAt)}; ese día es su primer cobro`;
      }
      if (!app.currentPeriodEnd) return null;
      return `${app.cancelAtPeriodEnd ? "Termina" : "Se renueva"} el ${day(app.currentPeriodEnd)}`;
    default:
      return null;
  }
}

export function posPlanText(app: AdminPosApp): string {
  if (!app.planName) return "Sin plan contratado";
  const price = app.planCost ? `${formatMoney(app.planCost, app.planCurrency ?? null)} ${formatPlanFrequency(app.planFrequency)}` : "";
  return [app.planName, price.trim()].filter(Boolean).join(" · ");
}

export function PosStatusBadge({ app, now }: { app: AdminPosApp; now: number }) {
  const status = effectivePosStatus(app, now);
  return (
    <AdminStatusBadge
      label={POS_APP_STATUS_LABELS[status] ?? "Sin estado"}
      tone={POS_APP_STATUS_TONE[status] ?? "neutral"}
    />
  );
}

/** Un negocio con Kadesh POS en una lista; abre su panel. */
export default function PosBusinessRow({
  app,
  now,
  onOpen,
}: {
  app: AdminPosApp;
  now: number;
  onOpen: (companyId: string) => void;
}) {
  const companyId = app.company?.id;
  return (
    <li>
      <button
        type="button"
        disabled={!companyId}
        onClick={() => companyId && onOpen(companyId)}
        className="flex w-full cursor-pointer items-center gap-3 p-4 text-left transition-colors hover:bg-orange-500/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-400"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-dash-surface-2 text-dash-soft">
          <HugeiconsIcon icon={CashierIcon} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 truncate font-semibold text-dash-ink">{app.company?.name || "Empresa sin nombre"}</span>
            <PosStatusBadge app={app} now={now} />
          </span>
          <span className="mt-0.5 block text-xs text-dash-muted">
            {[posPlanText(app), posDeadline(app, now)].filter(Boolean).join(" · ")}
          </span>
          {app.activatedAt ? (
            <span className="mt-0.5 block text-xs text-dash-faint">
              Activó Kadesh POS el {formatDateShort(app.activatedAt, false)}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}
