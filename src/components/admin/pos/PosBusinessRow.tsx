"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { DashAvatar } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { AdminStatusBadge, formatMoney, formatPlanFrequency } from "../ui";
import { POS_APP_STATUS, POS_APP_STATUS_LABELS, effectivePosStatus, isTrialWithPlan } from "./constants";
import {
  MONO_META_CLASS,
  NAME_CLASS,
  ROW_BUTTON_CLASS,
  ROW_PAD_CLASS,
  ROW_PAD_IN_CARD_CLASS,
  posPill,
  posStatusTone,
} from "./posStyles";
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
      className={posPill(posStatusTone(status))}
    />
  );
}

/** Un negocio con Kadesh POS en una lista; abre su panel. */
export default function PosBusinessRow({
  app,
  now,
  onOpen,
  inCard = false,
}: {
  app: AdminPosApp;
  now: number;
  onOpen: (companyId: string) => void;
  /** Inside an `AdminSectionCard` (Resumen): rows line up with the card padding. */
  inCard?: boolean;
}) {
  const companyId = app.company?.id;
  const name = app.company?.name || "Empresa sin nombre";
  return (
    <li>
      <button
        type="button"
        disabled={!companyId}
        onClick={() => companyId && onOpen(companyId)}
        className={cn(ROW_BUTTON_CLASS, inCard ? ROW_PAD_IN_CARD_CLASS : ROW_PAD_CLASS, "group")}
      >
        <DashAvatar name={name} tone="person" toneKey={companyId ?? name} size="md" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn(NAME_CLASS, "min-w-0 truncate")}>{name}</span>
            <PosStatusBadge app={app} now={now} />
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-dash-soft">
            {[posPlanText(app), posDeadline(app, now)].filter(Boolean).join(" · ")}
          </span>
          {app.activatedAt ? (
            <span className={cn(MONO_META_CLASS, "mt-1 block")}>
              Activó Kadesh POS el {formatDateShort(app.activatedAt, false)}
            </span>
          ) : null}
        </span>
        {companyId ? (
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={18}
            aria-hidden
            className="hidden shrink-0 text-dash-faint transition-colors group-hover:text-dash-ink sm:block"
          />
        ) : null}
      </button>
    </li>
  );
}
