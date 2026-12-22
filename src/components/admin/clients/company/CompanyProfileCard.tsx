"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Copy01Icon,
  LinkSquare02Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { DashAvatar } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { sileo } from "sileo";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { ROLE_LABELS } from "../../constants";
import {
  AdminAvatar,
  AdminButton,
  AdminProgressBar,
  AdminStatusBadge,
  formatCredits,
  formatMoney,
  formatPersonName,
  formatPlanFrequency,
  surfaceClass,
} from "../../ui";
import { getCurrentCreditPeriodParts } from "../../credits";
import { SubscriptionStatusBadge } from "../AdminCompaniesList";
import {
  LABEL_CLASS,
  MONO_META_CLASS,
  NEUTRAL_PILL_CLASS,
  QUIET_LINK_CLASS,
} from "../clientsStyles";
import type { AdminCompanyInsights, AdminCompanyProfile } from "../clients-queries";
import { daysUntil, lastAccessAt, monthLabel, stripeCustomerUrl } from "./format";
import AccountManagerSelect from "./ops/AccountManagerSelect";
import CompanyControl from "./ops/CompanyControl";

function categoriesLabel(value: unknown): string {
  if (!Array.isArray(value) || value.length === 0) return "Todas (sin límite)";
  return value.map(String).join(", ");
}

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    sileo.success({ title: `${label} copiado` });
  } catch {
    sileo.error({ title: "No se pudo copiar" });
  }
}

function CopyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs text-dash-faint">{label}</p>
        <p className="truncate font-k-mono text-xs text-dash-ink">{value}</p>
      </div>
      <button
        type="button"
        onClick={() => copy(value, label)}
        aria-label={`Copiar ${label}`}
        className={cn(
          "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink",
          FOCUS_RING_CLASS,
        )}
      >
        <HugeiconsIcon icon={Copy01Icon} size={16} />
      </button>
    </div>
  );
}

/**
 * Columna fija del 360: quién es la empresa, qué plan tiene, cuánto le queda,
 * quién está en el equipo y las dos acciones principales.
 */
export default function CompanyProfileCard({
  company,
  insights,
  focusPersonId,
  onAdjustPlan,
  onExtendTrial,
  onSendEmail,
  onFocusPerson,
  onRefresh,
}: {
  company: AdminCompanyProfile;
  insights: AdminCompanyInsights | null;
  focusPersonId: string | null;
  onAdjustPlan: (() => void) | null;
  /** Solo con plan gratuito (prueba). */
  onExtendTrial: (() => void) | null;
  onSendEmail: () => void;
  onFocusPerson: (userId: string) => void;
  onRefresh: () => void;
}) {
  const [showMore, setShowMore] = useState(false);
  const sub = company.subscriptions[0] ?? null;
  const period = company.creditPeriods[0] ?? null;
  const plan = period?.planAllowance ?? sub?.planLeadLimit ?? company.plan?.leadLimit ?? 0;
  const bonus = period?.bonusAllowance ?? company.purchasedBonusCredits ?? 0;
  const used = period?.used ?? 0;
  const total = plan + bonus;
  const remaining = Math.max(0, total - used);
  const { year, month } = getCurrentCreditPeriodParts();
  const teamStats = new Map((insights?.team ?? []).map((m) => [m.userId, m]));
  const lastLogin = company.users.reduce<string | null>(
    (max, u) => (u.lastLoginAt && (!max || u.lastLoginAt > max) ? u.lastLoginAt : max),
    null,
  );

  const trialEnd = sub?.status === "trialing" ? sub.currentPeriodEnd : null;
  const trialDays = daysUntil(trialEnd);
  let periodLine: string | null = null;
  if (trialEnd) {
    periodLine =
      trialDays != null && trialDays < 0
        ? `La prueba terminó el ${formatDateShort(trialEnd, false)}`
        : `Prueba hasta el ${formatDateShort(trialEnd, false)}`;
  } else if (sub?.currentPeriodEnd) {
    periodLine = `Renueva el ${formatDateShort(sub.currentPeriodEnd, false)}`;
  }

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-24">
      <aside className={cn(surfaceClass, "flex flex-col gap-5 p-4 sm:p-5")}>
        <div>
          <div className="flex items-start gap-3.5">
            <DashAvatar name={company.name} tone="person" toneKey={company.id} size="lg" />
            <div className="min-w-0 pt-1">
              <h2 className="font-k-display text-[1.45rem] font-bold leading-tight tracking-[-0.03em] text-dash-ink [overflow-wrap:anywhere]">
                {company.name}
              </h2>
              <p className={cn(MONO_META_CLASS, "mt-1")}>
                Cliente desde {formatDateShort(company.createdAt, false)}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <AdminStatusBadge
              label={sub?.planName || company.plan?.name || "Sin plan"}
              className={NEUTRAL_PILL_CLASS}
            />
            <SubscriptionStatusBadge status={sub?.status} />
            {company.suspendedAt ? <AdminStatusBadge label="Acceso suspendido" tone="danger" /> : null}
          </div>
          {sub?.planCost ? (
            <p className="mt-2.5 text-[13px] text-dash-soft">
              <span className="font-k-display font-semibold text-dash-ink">
                {formatMoney(sub.planCost, sub.planCurrency)}
              </span>{" "}
              {formatPlanFrequency(sub.planFrequency)}
            </p>
          ) : null}
          {periodLine ? (
            <p
              className={cn(
                "mt-1.5 text-xs",
                trialDays != null && trialDays <= 3 ? "font-semibold text-tint-amber-fg" : "text-dash-muted",
              )}
            >
              {periodLine}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-dash-faint">
            {insights?.lastActivityAt
              ? `Última actividad: ${formatDate(insights.lastActivityAt)}`
              : lastLogin
                ? `Último acceso: ${formatDate(lastLogin)}`
                : "Nadie del equipo ha entrado"}
          </p>
        </div>

        <div className="rounded-[14px] border border-dash-line p-3.5">
          <p className={LABEL_CLASS}>Créditos de {monthLabel(year, month)}</p>
          <p className="mt-1.5 text-sm tabular-nums text-dash-ink">
            <span className="font-k-display text-[1.6rem] font-bold leading-none tracking-[-0.04em]">
              {formatCredits(remaining)}
            </span>
            <span className="text-dash-faint"> / {formatCredits(total)}</span>
          </p>
          <div className="mt-2.5">
            <AdminProgressBar value={used} max={total} label="Créditos usados este mes" />
          </div>
          <p className="mt-2 text-xs text-dash-faint">
            {formatCredits(used)} usados · {formatCredits(plan)} del plan
            {bonus ? ` + ${formatCredits(bonus)} extra` : ""}
          </p>
        </div>

        {/* Ink, not orange: the top bar «Nuevo» is the one strong-orange action of the screen. */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          <AdminButton
            variant="dark"
            onClick={onAdjustPlan ?? undefined}
            disabled={!onAdjustPlan}
            title={onAdjustPlan ? undefined : "La empresa no tiene suscripción"}
            className="w-full"
          >
            Ajustar plan
          </AdminButton>
          <AdminButton variant="outline" icon={Mail01Icon} onClick={onSendEmail} className="w-full">
            Enviar correo
          </AdminButton>
          {onExtendTrial ? (
            <AdminButton variant="outline" onClick={onExtendTrial} className="w-full">
              Extender prueba
            </AdminButton>
          ) : null}
        </div>

        <AccountManagerSelect
          companyId={company.id}
          manager={company.accountManager}
          onChanged={onRefresh}
        />

        <div>
          <p className={LABEL_CLASS}>Equipo ({company.usersCount ?? company.users.length})</p>
          <ul className="mt-2 flex flex-col gap-0.5">
            {company.users.map((user) => {
              const stats = teamStats.get(user.id);
              const selected = user.id === focusPersonId;
              // Lo más reciente: acción registrada, panel abierto (latido) o login.
              const seen = lastAccessAt(
                lastAccessAt(stats?.lastActivityAt, stats?.lastSeenAt),
                user.lastLoginAt,
              );
              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => onFocusPerson(user.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors",
                      FOCUS_RING_CLASS,
                      selected ? "bg-dash-surface-2 ring-[1.5px] ring-dash-ink" : "hover:bg-dash-hover",
                    )}
                  >
                    <AdminAvatar name={user.name} lastName={user.lastName} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-dash-ink">
                        {formatPersonName(user.name, user.lastName)}
                        {user.suspendedAt ? (
                          <span className="ml-1.5 text-xs font-semibold text-tint-red-fg">· Suspendida</span>
                        ) : null}
                      </span>
                      <span className="block truncate text-xs text-dash-faint">
                        {ROLE_LABELS[user.roles[0]?.name ?? ""] ?? user.roles[0]?.name ?? "Sin rol"}
                        {" · "}
                        {seen ? formatDate(seen) : "Nunca entró"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* En móvil los datos secundarios se pliegan para llegar rápido a las secciones. */}
        <div className={showMore ? "block" : "hidden lg:block"}>
          <p className={LABEL_CLASS}>Más datos</p>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-xs text-dash-faint">Contacto</dt>
              <dd className="break-words text-dash-ink">
                {[company.contactEmail, company.contactPhone].filter(Boolean).join(" · ") || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-dash-faint">Categorías de Maps permitidas</dt>
              <dd className="break-words text-dash-ink">
                {categoriesLabel(company.allowedGooglePlaceCategories)}
              </dd>
            </div>
            {company.onboardingMainOffer ||
            company.onboardingIdealCustomer ||
            company.onboardingAvgTicketValue ||
            company.onboardingSalesPain ? (
              <div>
                <dt className="text-xs text-dash-faint">Lo que contó en el onboarding</dt>
                <dd className="mt-1 space-y-1 text-xs leading-relaxed text-dash-muted">
                  {company.onboardingMainOffer ? <p>Vende: {company.onboardingMainOffer}</p> : null}
                  {company.onboardingIdealCustomer ? (
                    <p>Cliente ideal: {company.onboardingIdealCustomer}</p>
                  ) : null}
                  {company.onboardingAvgTicketValue ? (
                    <p>Ticket promedio: {company.onboardingAvgTicketValue}</p>
                  ) : null}
                  {company.onboardingSalesPain ? (
                    <p>Lo que le duele: {company.onboardingSalesPain}</p>
                  ) : null}
                </dd>
              </div>
            ) : null}
            <CopyRow label="ID de empresa" value={company.id} />
            {sub?.stripeCustomerId ? (
              <div className="flex flex-col gap-1.5">
                <CopyRow label="Cliente de Stripe" value={sub.stripeCustomerId} />
                <a
                  href={stripeCustomerUrl(sub.stripeCustomerId)}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(QUIET_LINK_CLASS, "self-start text-xs")}
                >
                  Ver en Stripe
                  <HugeiconsIcon icon={LinkSquare02Icon} size={14} />
                </a>
              </div>
            ) : null}
          </dl>
        </div>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
          className={cn(QUIET_LINK_CLASS, "-mt-2 self-start text-xs lg:hidden")}
        >
          {showMore ? "Ver menos" : "Ver más datos"}
        </button>
      </aside>

      <CompanyControl company={company} onChanged={onRefresh} />
    </div>
  );
}
