"use client";

import { useState, type ReactNode } from "react";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import {
  type PlanFeatureKey,
  PLAN_FEATURE_KEYS,
  PLAN_FEATURES_MAP,
  SUBSCRIPTION_STATUS_OPTIONS,
} from "kadesh/constants/constans";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import type { AdminSubscriptionRow } from "./types";
import {
  ADMIN_CREDIT_GRANT_MAX,
  ADMIN_CREDIT_GRANT_PRESETS,
} from "./constants";
import { getSubscriptionCredits } from "./credits";
import { subscriptionStatusTone, tonePill } from "./clients/clientsStyles";
import {
  AdminButton,
  AdminModal,
  AdminStatStrip,
  AdminStatTile,
  adminInputClass,
  adminLabelClass,
  formatCredits,
  formatMoney,
  formatPersonName,
  formatPlanFrequency,
} from "./ui";

/** Fact cell of the summary strip: mono label, value in Inter Tight. */
function FactCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-dash-surface px-4 py-3">
      <p className={META_CLASS}>{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/** Selectable option (credit preset, plan module): selection in ink, never orange. */
const optionClass = (selected: boolean) =>
  cn(
    "cursor-pointer rounded-[14px] border transition-colors",
    selected ? "border-dash-ink bg-dash-surface-2" : "border-dash-line bg-dash-surface hover:border-dash-line-strong",
  );

function normalizePlanFeatures(
  value: unknown,
): Array<{ key: string; included?: boolean | null }> {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is { key: string; included?: boolean | null } =>
      Boolean(v && (v as { key?: unknown }).key),
    )
    .map((v) => ({ key: String(v.key), included: v.included ?? null }));
}

function toCalendarDay(value: string | null) {
  if (!value) return "";
  // Keystone manda los días de calendario como `YYYY-MM-DD`. `new Date()` los lee en UTC y en
  // México los mostraba un día antes; al guardar, el periodo se recorría un día cada vez.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function calendarDayOrNull(value: string) {
  const v = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  return v;
}

const FEATURE_KEYS = Object.values(PLAN_FEATURE_KEYS);

export default function AdminSubscriptionEditor({
  isOpen,
  onClose,
  subscription,
  saving,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  subscription: AdminSubscriptionRow | null;
  saving: boolean;
  onSave: (args: {
    subscriptionId: string;
    planFeaturesPayload: Array<{ key: string; included: boolean }>;
    activatedAt?: string | null;
    currentPeriodEnd?: string | null;
    creditsToAdd?: number;
  }) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Record<string, boolean>>({});
  const [activatedAtLocal, setActivatedAtLocal] = useState("");
  const [currentPeriodEndLocal, setCurrentPeriodEndLocal] = useState("");
  const [creditsToAdd, setCreditsToAdd] = useState("");
  const [hydratedId, setHydratedId] = useState<string | null>(null);

  useApplyOnKeyChange(`${isOpen}\0${subscription?.id ?? ""}`, () => {
    if (!isOpen || !subscription?.id) {
      setHydratedId(null);
      return;
    }
    if (hydratedId === subscription.id) return;

    const fromSub = normalizePlanFeatures(subscription.planFeatures);
    const next: Record<string, boolean> = {};
    for (const key of FEATURE_KEYS) {
      next[key] = fromSub.find((f) => f.key === key)?.included ?? false;
    }
    setDraft(next);
    setActivatedAtLocal(toCalendarDay(subscription.activatedAt));
    setCurrentPeriodEndLocal(toCalendarDay(subscription.currentPeriodEnd));
    setCreditsToAdd("");
    setHydratedId(subscription.id);
  });

  const contact = subscription?.company?.users?.[0];
  const credits = getSubscriptionCredits(subscription);
  const parsedCreditsToAdd = Math.floor(Number(creditsToAdd));
  const hasCreditsToAdd =
    Number.isFinite(parsedCreditsToAdd) && parsedCreditsToAdd >= 1;
  const creditsToAddError =
    creditsToAdd.trim() !== "" &&
    (!Number.isFinite(parsedCreditsToAdd) ||
      parsedCreditsToAdd < 1 ||
      parsedCreditsToAdd > ADMIN_CREDIT_GRANT_MAX)
      ? `Indica entre 1 y ${formatCredits(ADMIN_CREDIT_GRANT_MAX)} créditos.`
      : null;
  const statusLabel =
    SUBSCRIPTION_STATUS_OPTIONS.find((o) => o.value === subscription?.status)
      ?.label ?? "Sin estado";

  const save = async () => {
    if (!subscription) return;
    await onSave({
      subscriptionId: subscription.id,
      planFeaturesPayload: FEATURE_KEYS.map((key) => ({
        key,
        included: Boolean(draft[key]),
      })),
      activatedAt: calendarDayOrNull(activatedAtLocal),
      currentPeriodEnd: calendarDayOrNull(currentPeriodEndLocal),
      creditsToAdd: hasCreditsToAdd ? parsedCreditsToAdd : undefined,
    });
  };

  return (
    <AdminModal
      open={isOpen && Boolean(subscription)}
      onClose={onClose}
      size="lg"
      ariaLabel="Ajustar plan"
      title={subscription?.company?.name ?? "Empresa sin nombre"}
      subtitle={
        <>
          {formatPersonName(contact?.name, contact?.lastName)}
          {contact?.email ? ` · ${contact.email}` : ""}
        </>
      }
      footer={
        <>
          <AdminButton variant="outline" onClick={onClose}>
            Cancelar
          </AdminButton>
          {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
          <AdminButton variant="dark" disabled={saving || Boolean(creditsToAddError)} onClick={save}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </AdminButton>
        </>
      }
    >
      {subscription ? (
        <div className="flex flex-col gap-6">
          <section className="grid grid-cols-1 gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line sm:grid-cols-3">
            <FactCell label="Plan">
              <p className="font-k-display text-[15px] font-semibold tracking-[-0.01em] text-dash-ink">
                {subscription.planName ?? "—"}
              </p>
              <p className="mt-0.5 text-xs text-dash-muted">
                {formatMoney(subscription.planCost, subscription.planCurrency)}{" "}
                {formatPlanFrequency(subscription.planFrequency)}
              </p>
            </FactCell>
            <FactCell label="Estado">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5",
                  tonePill(subscriptionStatusTone(subscription.status)),
                )}
              >
                {statusLabel}
              </span>
              <p className="mt-1 text-xs text-dash-muted">
                Del plan: {formatCredits(subscription.planLeadLimit)} / mes
              </p>
            </FactCell>
            <FactCell label="Periodo actual">
              <p className="font-k-mono text-[0.8rem] font-medium text-dash-ink">
                {formatDateShort(subscription.activatedAt, false)} →{" "}
                {formatDateShort(subscription.currentPeriodEnd, false)}
              </p>
            </FactCell>
          </section>

          <section>
            <h4 className={META_CLASS}>Créditos de este mes</h4>
            <p className="mb-3 mt-1 text-xs text-dash-muted">
              Los extra se suman ahora y se mantienen cada mes, igual que una recarga.
            </p>
            <AdminStatStrip inset columns="grid-cols-2 sm:grid-cols-4" className="mb-4">
              <AdminStatTile bare label="Disponibles" value={formatCredits(credits.remaining)} />
              <AdminStatTile bare label="Del plan" value={formatCredits(credits.plan)} />
              <AdminStatTile bare label="Extra" value={formatCredits(credits.bonus)} />
              <AdminStatTile bare label="Usados" value={formatCredits(credits.used)} />
            </AdminStatStrip>
            <label className="block">
              <span className={adminLabelClass}>Agregar créditos extra</span>
              <input
                type="number"
                min={1}
                max={ADMIN_CREDIT_GRANT_MAX}
                step={1}
                inputMode="numeric"
                value={creditsToAdd}
                onChange={(e) => setCreditsToAdd(e.target.value)}
                disabled={saving}
                placeholder="Ej. 250"
                className={adminInputClass}
              />
            </label>
            {creditsToAddError ? (
              <p className="mt-2 text-xs font-medium text-tint-red-fg">{creditsToAddError}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {ADMIN_CREDIT_GRANT_PRESETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  disabled={saving}
                  aria-pressed={creditsToAdd === String(amount)}
                  onClick={() => setCreditsToAdd(String(amount))}
                  className={cn(
                    "h-11 rounded-full border px-4 font-k-display text-sm font-semibold tabular-nums transition-colors disabled:opacity-60",
                    creditsToAdd === String(amount)
                      ? "cursor-pointer border-dash-ink bg-dash-ink text-dash-on-ink"
                      : "cursor-pointer border-dash-line bg-dash-surface text-dash-ink hover:border-dash-ink",
                  )}
                >
                  +{formatCredits(amount)}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className={META_CLASS}>Fechas del periodo</h4>
            <p className="mb-3 mt-1 text-xs text-dash-muted">
              Úsalas si el cobro ya pasó y hay que alinear el ciclo.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={adminLabelClass}>Inicio</span>
                <input
                  type="date"
                  value={activatedAtLocal}
                  onChange={(e) => setActivatedAtLocal(e.target.value)}
                  disabled={saving}
                  className={adminInputClass}
                />
              </label>
              <label className="block">
                <span className={adminLabelClass}>Vence</span>
                <input
                  type="date"
                  value={currentPeriodEndLocal}
                  onChange={(e) => setCurrentPeriodEndLocal(e.target.value)}
                  disabled={saving}
                  className={adminInputClass}
                />
              </label>
            </div>
          </section>

          <section>
            <h4 className={META_CLASS}>Qué incluye este plan</h4>
            <p className="mb-3 mt-1 text-xs text-dash-muted">
              Activa o quita módulos. El cambio aplica al instante para esa empresa.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FEATURE_KEYS.map((key) => {
                const meta = PLAN_FEATURES_MAP[key as PlanFeatureKey];
                const checked = Boolean(draft[key]);
                return (
                  <label key={key} className={cn(optionClass(checked), "flex min-h-11 items-start gap-3 px-3.5 py-3")}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={saving}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          [key]: e.target.checked,
                        }))
                      }
                      className="mt-1 h-4 w-4 accent-dash-ink"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-dash-ink">{meta?.name ?? key}</span>
                      {meta?.description ? (
                        <span className="mt-0.5 block text-xs text-dash-muted">{meta.description}</span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}
    </AdminModal>
  );
}
