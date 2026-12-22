"use client";

import { useState } from "react";
import { useLazyQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import { DASH_EASE, ToneIcon } from "kadesh/components/app-shell";
import { TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  Cancel01Icon,
  CreditCardIcon,
  Money03Icon,
  PackageIcon,
  GiftIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import {
  STRIPE_PLAN_CHECK_QUERY,
  type StripePlanCheckResponse,
} from "./queries";
import { PLAN_FREQUENCY_OPTIONS } from "./constants";
import type { AdminPlanDraft, AdminPlanRow } from "./types";
import FeatureBetaBadge from "kadesh/components/profile/sales/planes/FeatureBetaBadge";
import {
  mergePlanFeatures,
  toPlanFeaturesPayload,
  type PlanFeatureEntry,
} from "./planFeatures";
import AdminStripeCheckDialog from "./AdminStripeCheckDialog";
import {
  AdminButton,
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
  formatCredits,
  formatMoney,
  formatPlanFrequency,
} from "./ui";
import {
  FIELD_ERROR_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_CLASS,
  optionClass,
} from "./contentStyles";
import { adminErrorText } from "./errors";

function numberToInput(value: number | null | undefined) {
  return value == null ? "" : String(value);
}

function inputToNumber(value: string): number | null {
  const v = value.trim();
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function buildDraft(plan: AdminPlanRow, features: PlanFeatureEntry[]): AdminPlanDraft {
  return {
    name: plan.name ?? "",
    cost: numberToInput(plan.cost),
    costOld: numberToInput(plan.costOld),
    currency: plan.currency ?? "mxn",
    frequency: plan.frequency ?? "monthly",
    leadLimit: numberToInput(plan.leadLimit),
    active: plan.active ?? false,
    bestSeller: plan.bestSeller ?? false,
    referralUpfrontCommissionPct: numberToInput(
      plan.referralUpfrontCommissionPct,
    ),
    referralRecurringCommissionPct: numberToInput(
      plan.referralRecurringCommissionPct,
    ),
    stripePriceId: plan.stripePriceId ?? "",
    stripeProductId: plan.stripeProductId ?? "",
    features: features.map((f) => ({ ...f })),
  };
}

export type AdminPlanSavePayload = {
  planId: string;
  data: Record<string, unknown>;
};

/**
 * Wrapper: remonta el form con `key={plan.id}` para hidratar el borrador
 * sin un effect (evita setState-en-effect del linter).
 */
export default function AdminPlanEditor({
  isOpen,
  plan,
  saving,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  plan: AdminPlanRow | null;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: AdminPlanSavePayload) => Promise<void>;
}) {
  // AnimatePresence afuera: así el modal también anima al cerrarse (antes se desmontaba de golpe).
  return (
    <AnimatePresence>
      {isOpen && plan ? (
        <AdminPlanEditorForm
          key={plan.id}
          plan={plan}
          saving={saving}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </AnimatePresence>
  );
}

function AdminPlanEditorForm({
  plan,
  saving,
  onClose,
  onSave,
}: {
  plan: AdminPlanRow;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: AdminPlanSavePayload) => Promise<void>;
}) {
  const [draft, setDraft] = useState<AdminPlanDraft>(() =>
    buildDraft(plan, mergePlanFeatures(plan.planFeatures)),
  );
  /** "check" = solo consultar; "save" = verificar y luego guardar. */
  const [checkIntent, setCheckIntent] = useState<"check" | "save" | null>(null);

  const [runCheck, { data: checkData, loading: checking, error: checkError }] =
    useLazyQuery<StripePlanCheckResponse>(STRIPE_PLAN_CHECK_QUERY, {
      fetchPolicy: "network-only",
    });

  const set = <K extends keyof AdminPlanDraft>(
    key: K,
    value: AdminPlanDraft[K],
  ) => setDraft((prev) => ({ ...prev, [key]: value }));

  function patchFeature(
    featureKey: string,
    patch: Partial<Pick<PlanFeatureEntry, "name" | "description" | "included" | "beta">>,
  ) {
    setDraft((prev) => ({
      ...prev,
      features: prev.features.map((f) =>
        f.key === featureKey ? { ...f, ...patch } : f,
      ),
    }));
  }

  const costNumber = inputToNumber(draft.cost);
  const billingChanged =
    costNumber !== (plan.cost ?? null) ||
    draft.currency.trim().toLowerCase() !==
      (plan.currency ?? "").trim().toLowerCase() ||
    draft.frequency !== (plan.frequency ?? "") ||
    draft.stripePriceId.trim() !== (plan.stripePriceId ?? "").trim();

  const nameError = draft.name.trim() === "" ? "Ponle un nombre al plan." : null;
  const costError =
    draft.cost.trim() !== "" && (costNumber == null || costNumber < 0)
      ? "El monto tiene que ser un número de 0 o más."
      : null;
  const includedCount = draft.features.filter((f) => f.included).length;
  const invalid = Boolean(nameError || costError);

  function checkVariables() {
    return {
      input: {
        planId: plan.id,
        stripePriceId: draft.stripePriceId.trim() || null,
        cost: inputToNumber(draft.cost),
        currency: draft.currency.trim() || null,
        frequency: draft.frequency || null,
      },
    };
  }

  function openCheck(intent: "check" | "save") {
    setCheckIntent(intent);
    runCheck({ variables: checkVariables() });
  }

  async function persist() {
    await onSave({
      planId: plan.id,
      data: {
        name: draft.name.trim(),
        cost: inputToNumber(draft.cost),
        costOld: inputToNumber(draft.costOld),
        currency: draft.currency.trim().toLowerCase(),
        frequency: draft.frequency,
        leadLimit: inputToNumber(draft.leadLimit),
        active: draft.active,
        bestSeller: draft.bestSeller,
        referralUpfrontCommissionPct: inputToNumber(
          draft.referralUpfrontCommissionPct,
        ),
        referralRecurringCommissionPct: inputToNumber(
          draft.referralRecurringCommissionPct,
        ),
        stripePriceId: draft.stripePriceId.trim() || null,
        stripeProductId: draft.stripeProductId.trim() || null,
        planFeatures: toPlanFeaturesPayload(draft.features),
      },
    });
    setCheckIntent(null);
  }

  return (
    <>
      <AdminStripeCheckDialog
        isOpen={checkIntent !== null}
        planName={draft.name || "este plan"}
        loading={checking}
        result={checkData?.stripePlanCheck ?? null}
        error={checkError ? adminErrorText(checkError, "No se pudo revisar el plan en Stripe. Intenta de nuevo.") : null}
        saving={saving}
        onRetry={() => runCheck({ variables: checkVariables() })}
        onClose={() => {
          if (!saving) setCheckIntent(null);
        }}
        onConfirm={checkIntent === "save" ? persist : undefined}
      />

      <>
        <motion.div data-body-scroll-lock
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.3, ease: DASH_EASE }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 pointer-events-none"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Editar ${plan.name ?? "plan"}`}
            className={cn(MODAL_PANEL_CLASS, "max-w-3xl")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={MODAL_HEADER_CLASS}>
              <div className="flex min-w-0 items-start gap-3">
                <ToneIcon icon={PackageIcon} tone="amber" size="stat" />
                <div className="min-w-0">
                  <h3 className={MODAL_TITLE_CLASS}>{plan.name ?? "Plan sin nombre"}</h3>
                  <p className="mt-1 font-k-mono text-[0.72rem] text-dash-muted">
                    {formatMoney(plan.cost, plan.currency)}{" "}
                    {formatPlanFrequency(plan.frequency)} ·{" "}
                    {plan.subscriptionsCount ?? 0} suscripción
                    {plan.subscriptionsCount === 1 ? "" : "es"}
                  </p>
                </div>
              </div>
              <button type="button" onClick={onClose} className={MODAL_CLOSE_CLASS} aria-label="Cerrar">
                <HugeiconsIcon icon={Cancel01Icon} size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-7 px-5 py-5 sm:px-6">
              <section>
                <EditorSectionTitle icon={ViewIcon} tone="green" title="Nombre y visibilidad" />
                <label className="block">
                  <span className={adminLabelClass}>Nombre</span>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => set("name", e.target.value)}
                    disabled={saving}
                    className={adminInputClass}
                  />
                </label>
                {nameError ? <p className={FIELD_ERROR_CLASS}>{nameError}</p> : null}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className={cn(optionClass(draft.active), "flex min-h-11 items-start gap-3 rounded-[14px] px-3.5 py-3")}>
                    <input
                      type="checkbox"
                      checked={draft.active}
                      disabled={saving}
                      onChange={(e) => set("active", e.target.checked)}
                      className="mt-1 h-4 w-4 accent-dash-ink"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-dash-ink">
                        Visible para contratar
                      </span>
                      <span className="mt-0.5 block text-xs text-dash-muted">
                        Apagarlo lo quita de la página de precios. Quien ya lo
                        tiene no pierde nada.
                      </span>
                    </span>
                  </label>
                  <label className={cn(optionClass(draft.bestSeller), "flex min-h-11 items-start gap-3 rounded-[14px] px-3.5 py-3")}>
                    <input
                      type="checkbox"
                      checked={draft.bestSeller}
                      disabled={saving}
                      onChange={(e) => set("bestSeller", e.target.checked)}
                      className="mt-1 h-4 w-4 accent-dash-ink"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-dash-ink">
                        Marcar como el más vendido
                      </span>
                      <span className="mt-0.5 block text-xs text-dash-muted">
                        Lo destaca en precios y en el panel del cliente.
                      </span>
                    </span>
                  </label>
                </div>
              </section>

              <section>
                <EditorSectionTitle
                  icon={Money03Icon}
                  tone="green"
                  title="Precio y cobro"
                  description="Esto es lo que ve la gente en precios y lo que se cobra al contratar. Cambiarlo pide verificar con Stripe."
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={adminLabelClass}>Monto</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      value={draft.cost}
                      onChange={(e) => set("cost", e.target.value)}
                      disabled={saving}
                      className={cn(adminInputClass, "font-k-display font-semibold tabular-nums")}
                    />
                  </label>
                  <label className="block">
                    <span className={adminLabelClass}>
                      Precio tachado (opcional)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      value={draft.costOld}
                      onChange={(e) => set("costOld", e.target.value)}
                      disabled={saving}
                      placeholder="Para mostrar un descuento"
                      className={cn(adminInputClass, "tabular-nums")}
                    />
                  </label>
                  <label className="block">
                    <span className={adminLabelClass}>Moneda</span>
                    <input
                      type="text"
                      value={draft.currency}
                      onChange={(e) => set("currency", e.target.value)}
                      disabled={saving}
                      placeholder="mxn"
                      className={cn(adminInputClass, "font-k-mono uppercase")}
                    />
                  </label>
                  <label className="block">
                    <span className={adminLabelClass}>Frecuencia</span>
                    <select
                      value={draft.frequency}
                      onChange={(e) => set("frequency", e.target.value)}
                      disabled={saving}
                      className={adminSelectClass}
                    >
                      {PLAN_FREQUENCY_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className={adminLabelClass}>Créditos al mes</span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      value={draft.leadLimit}
                      onChange={(e) => set("leadLimit", e.target.value)}
                      disabled={saving}
                      className={cn(adminInputClass, "tabular-nums")}
                    />
                  </label>
                </div>
                {costError ? <p className={FIELD_ERROR_CLASS}>{costError}</p> : null}
                {billingChanged ? (
                  <div className={cn("mt-3 flex items-start gap-3 rounded-[14px] p-3.5", TONE_TILE_CLASS.amber)}>
                    <HugeiconsIcon
                      icon={Alert02Icon}
                      size={18}
                      className="mt-0.5 shrink-0"
                    />
                    <p className="text-xs font-medium leading-relaxed">
                      Vas a cambiar el cobro. Al guardar te mostramos cómo está
                      este plan en Stripe para que lo confirmes.
                    </p>
                  </div>
                ) : null}
              </section>

              <section>
                <EditorSectionTitle
                  icon={CreditCardIcon}
                  tone="violet"
                  title="Stripe"
                  description="El precio de Stripe no se edita: si cambia el monto, crea uno nuevo allá y pega su ID aquí."
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={adminLabelClass}>ID del precio</span>
                    <input
                      type="text"
                      value={draft.stripePriceId}
                      onChange={(e) => set("stripePriceId", e.target.value)}
                      disabled={saving}
                      placeholder="price_..."
                      className={cn(adminInputClass, "font-k-mono text-[13px]")}
                    />
                  </label>
                  <label className="block">
                    <span className={adminLabelClass}>ID del producto</span>
                    <input
                      type="text"
                      value={draft.stripeProductId}
                      onChange={(e) => set("stripeProductId", e.target.value)}
                      disabled={saving}
                      placeholder="prod_..."
                      className={cn(adminInputClass, "font-k-mono text-[13px]")}
                    />
                  </label>
                </div>
                <AdminButton
                  variant="outline"
                  onClick={() => openCheck("check")}
                  disabled={saving || !draft.stripePriceId.trim()}
                  className="mt-3"
                >
                  Verificar con Stripe
                </AdminButton>
              </section>

              <section>
                <EditorSectionTitle
                  icon={GiftIcon}
                  tone="teal"
                  title="Comisión de referidos"
                  description="Porcentaje que gana quien refiere. 20 = 20%."
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={adminLabelClass}>Primer pago</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.1"
                      inputMode="decimal"
                      value={draft.referralUpfrontCommissionPct}
                      onChange={(e) =>
                        set("referralUpfrontCommissionPct", e.target.value)
                      }
                      disabled={saving}
                      className={cn(adminInputClass, "tabular-nums")}
                    />
                  </label>
                  <label className="block">
                    <span className={adminLabelClass}>Pagos recurrentes</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.1"
                      inputMode="decimal"
                      value={draft.referralRecurringCommissionPct}
                      onChange={(e) =>
                        set("referralRecurringCommissionPct", e.target.value)
                      }
                      disabled={saving}
                      className={cn(adminInputClass, "tabular-nums")}
                    />
                  </label>
                </div>
              </section>

              <section>
                <EditorSectionTitle
                  icon={PackageIcon}
                  tone="amber"
                  title="Qué incluye este plan"
                  description={`${includedCount} de ${draft.features.length} módulos incluidos. El nombre y la descripción se editan una sola vez para todos los planes, en Planes → Módulos. Si un módulo está en beta, márcalo aquí: en los planes se ve la etiqueta Beta.`}
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {draft.features.map((f) => (
                    <div
                      key={f.key}
                      className={cn(
                        "flex flex-col gap-1 rounded-[14px] border px-3.5 py-3 transition-colors",
                        f.included ? "border-dash-ink bg-dash-surface-2" : "border-dash-line bg-dash-surface",
                      )}
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={f.included}
                          disabled={saving}
                          onChange={(e) =>
                            patchFeature(f.key, { included: e.target.checked })
                          }
                          className="mt-1 size-4 accent-dash-ink"
                        />
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-dash-ink">
                              {f.name}
                            </span>
                            {f.beta ? <FeatureBetaBadge /> : null}
                          </span>
                          {f.description ? (
                            <span className="mt-0.5 block text-xs text-dash-muted">
                              {f.description}
                            </span>
                          ) : null}
                        </span>
                      </label>
                      <label className="ml-7 inline-flex min-h-11 cursor-pointer items-center gap-2 self-start text-xs font-medium text-dash-muted">
                        <input
                          type="checkbox"
                          checked={f.beta}
                          disabled={saving}
                          onChange={(e) =>
                            patchFeature(f.key, { beta: e.target.checked })
                          }
                          className="size-4 accent-tint-violet-fg"
                        />
                        En fase beta
                      </label>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className={cn(MODAL_FOOTER_CLASS, "sm:justify-between")}>
              <p className="font-k-mono text-[0.72rem] text-dash-muted">
                {formatCredits(inputToNumber(draft.leadLimit))} créditos ·{" "}
                {includedCount} módulos
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <AdminButton variant="outline" onClick={onClose} disabled={saving}>
                  Cancelar
                </AdminButton>
                {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
                <AdminButton
                  variant="dark"
                  disabled={saving || invalid}
                  onClick={() => {
                    if (billingChanged) openCheck("save");
                    else void persist();
                  }}
                >
                  {saving
                    ? "Guardando..."
                    : billingChanged
                      ? "Verificar y guardar"
                      : "Guardar plan"}
                </AdminButton>
              </div>
            </div>
          </div>
        </motion.div>
      </>
    </>
  );
}

/** Section title inside the editor: 22 px tinted tile + mono uppercase title, optional help line. */
function EditorSectionTitle({
  icon,
  tone,
  title,
  description,
}: {
  icon: IconSvgElement;
  tone: AppTone;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-3">
      <h4 className={cn(META_CLASS, "flex items-center gap-2")}>
        <ToneIcon icon={icon} tone={tone} size="card" />
        {title}
      </h4>
      {description ? <p className="mt-1.5 text-xs leading-relaxed text-dash-muted">{description}</p> : null}
    </div>
  );
}
