"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { AnimatePresence, motion } from "framer-motion";
import {
  SAAS_PLANS_QUERY,
  type SaasPlansResponse,
  type SaasPlanItem,
} from "kadesh/components/profile/sales/queries";
import { useSubscription } from "kadesh/components/profile/sales/SubscriptionContext";
import { Routes } from "kadesh/core/routes";
import { cn } from "kadesh/utils/cn";
import PlanFeatureGroups from "kadesh/components/profile/sales/planes/PlanFeatureGroups";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { KADESH_URIM_AI_NAME } from "kadesh/components/profile/ai/constants";
import { useUser } from "kadesh/utils/UserContext";
import { PillButton } from "kadesh/components/brand";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";

/*
 * Brand v2 (2026-12-22): surface cards (24px), Inter Tight names, a big numeral price with mono
 * meta, ink highlight for the current / best-selling plan (no orange glow) and a single strong
 * orange CTA per card set (the best seller's). See README → «Rediseño v2 (2026-12-22)».
 */
const CARD_CLASS = "relative rounded-[24px] border bg-dash-surface p-6 sm:p-7";
/** Ink outline for the plan that leads the set: 1px border + 1px ring = 2px without a layout shift. */
const CARD_EMPHASIS_CLASS = "border-dash-ink shadow-[0_0_0_1px_var(--dash-ink)]";
const INK_CHIP_CLASS =
  "inline-flex h-6 items-center whitespace-nowrap rounded-full bg-dash-ink px-2.5 font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] text-dash-on-ink";
const PLAN_NAME_CLASS =
  "font-k-display text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-dash-ink";
const PERSONA_CLASS = "mt-1 text-[0.8rem] leading-snug text-dash-muted";
const CREDITS_TEXT_CLASS = "mt-3 text-sm leading-relaxed text-dash-muted";
const CREDITS_STRONG_CLASS = "font-k-display font-bold tabular-nums text-dash-ink";

/** Subscribe / current-plan button. `primary` = the one strong orange split pill of the set. */
function PlanCtaButton({
  label,
  primary,
  disabled,
  onClick,
  className = "",
}: {
  label: string;
  primary: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}) {
  if (primary && !disabled) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${ACCENT_PILL_CLASS} h-12 w-full justify-between pl-5 pr-1.5 text-[0.95rem] ${className}`}
      >
        <span>{label}</span>
        <span aria-hidden className={ACCENT_PILL_DOT_CLASS}>
          <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2} />
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${GHOST_PILL_CLASS} h-12 w-full px-5 text-[0.95rem] ${className}`}
    >
      {label}
    </button>
  );
}

function formatPrice(
  cost: number,
  currency: string,
  frequency: string,
): string {
  const formatter = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: currency || "MXN",
  });
  return formatter.format(cost);
}

function formatPeriod(frequency: string): string {
  const f = frequency?.toLowerCase();
  return f === "monthly" ? "mes" : f === "annual" ? "año" : frequency || "";
}

function isMonthlyFrequency(frequency: string): boolean {
  const f = frequency?.toLowerCase();
  return f === "monthly" || f === "month";
}

function isAnnualFrequency(frequency: string): boolean {
  const f = frequency?.toLowerCase();
  return f === "annual" || f === "yearly" || f === "year";
}

function normalizePlanBaseKey(name: string): string {
  return name
    .trim()
    .replace(/\s+anual\s*$/i, "")
    .trim()
    .toLowerCase();
}

function displayTierNameFromPlanName(name: string): string {
  return name
    .trim()
    .replace(/\s+anual\s*$/i, "")
    .trim();
}

type SaasPlanPair = {
  baseKey: string;
  displayName: string;
  monthly: SaasPlanItem | null;
  annual: SaasPlanItem | null;
};

function groupPaidPlansIntoPairs(paidPlans: SaasPlanItem[]): SaasPlanPair[] {
  const map = new Map<
    string,
    {
      monthly?: SaasPlanItem;
      annual?: SaasPlanItem;
      displayName?: string;
    }
  >();

  for (const p of paidPlans) {
    const key = normalizePlanBaseKey(p.name);
    const entry = map.get(key) ?? {};
    if (isMonthlyFrequency(p.frequency)) {
      entry.monthly = p;
      entry.displayName =
        entry.displayName ?? displayTierNameFromPlanName(p.name);
    } else if (isAnnualFrequency(p.frequency)) {
      entry.annual = p;
      entry.displayName =
        entry.displayName ?? displayTierNameFromPlanName(p.name);
    } else {
      entry.monthly = entry.monthly ?? p;
      entry.displayName =
        entry.displayName ?? displayTierNameFromPlanName(p.name);
    }
    map.set(key, entry);
  }

  return [...map.entries()].map(([baseKey, v]) => ({
    baseKey,
    displayName: v.displayName ?? baseKey,
    monthly: v.monthly ?? null,
    annual: v.annual ?? null,
  }));
}

function sortKeyForPair(pair: SaasPlanPair): number {
  if (pair.monthly) return pair.monthly.cost;
  if (pair.annual) return pair.annual.cost / 12;
  return 0;
}

function annualSavingsVsMonthly(
  monthly: SaasPlanItem | null,
  annual: SaasPlanItem | null,
): number | null {
  if (!monthly || !annual) return null;
  if (monthly.cost <= 0) return null;
  return monthly.cost * 12 - annual.cost;
}

function isCurrentPlanForPair(
  currentPlanName: string | null,
  pair: SaasPlanPair,
): boolean {
  if (!currentPlanName) return false;
  const cur = currentPlanName.trim().toLowerCase();
  return (
    pair.monthly?.name.trim().toLowerCase() === cur ||
    pair.annual?.name.trim().toLowerCase() === cur
  );
}

function getPriceAriaLabel(plan: SaasPlanItem): string {
  const price = formatPrice(plan.cost, plan.currency, plan.frequency);
  const period = formatPeriod(plan.frequency);
  if (plan.costOld != null && plan.costOld > plan.cost) {
    const oldPrice = formatPrice(plan.costOld, plan.currency, plan.frequency);
    return `Precio del plan ${plan.name} de Kadesh: antes ${oldPrice}, ahora ${price} al ${period} en pesos mexicanos`;
  }
  return `Precio del plan ${plan.name} de Kadesh: ${price} al ${period} en pesos mexicanos`;
}

function PlanPriceLine({
  price,
  oldPrice,
  currency,
  periodLabel,
  ariaLabel,
  align = "center",
}: {
  price: number;
  oldPrice?: number | null;
  currency: string;
  periodLabel: string;
  ariaLabel?: string;
  align?: "center" | "left";
}) {
  const showOldPrice = oldPrice != null && oldPrice > price;
  const alignClass = align === "center" ? "items-center" : "items-start";
  const rowClass = align === "center" ? "justify-center" : "justify-start";

  return (
    <div
      aria-label={ariaLabel}
      className={cn("flex flex-col gap-1", alignClass)}
    >
      {showOldPrice && (
        <span className="font-k-display text-base font-semibold tabular-nums text-dash-muted line-through decoration-1">
          {formatPrice(oldPrice, currency, "monthly")}
        </span>
      )}
      <p
        className={cn("flex flex-col gap-1.5", alignClass, rowClass)}
      >
        <span className="whitespace-nowrap font-k-display text-[2.6rem] font-extrabold leading-none tracking-[-0.045em] tabular-nums text-dash-ink sm:text-[2.85rem]">
          {formatPrice(price, currency, "monthly")}
        </span>
        <span className="shrink-0 whitespace-nowrap font-k-mono text-[0.7rem] uppercase tracking-[0.06em] text-dash-muted">
          {currency} {periodLabel}
        </span>
      </p>
    </div>
  );
}

function formatCostPerLead(
  cost: number,
  leadLimit: number | null,
): string | null {
  if (!leadLimit || leadLimit <= 0) return null;
  const perLead = cost / leadLimit;
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(perLead);
}

const PLAN_PERSONAS: Record<string, string> = {
  starter: "Para vendedores independientes y equipos de 1–2 personas",
  pro: "Para equipos de ventas en crecimiento con múltiples vendedores",
  agencia: "Para agencias con múltiples carteras de clientes",
};

const PLAN_CTA: Record<string, string> = {
  starter: "Empezar con Starter",
  pro: "Empezar con Pro",
  agencia: "Contactar para Agencia",
};

function getPlanPersona(name: string): string | null {
  return PLAN_PERSONAS[name.trim().toLowerCase()] ?? null;
}

function getPlanPersonaForTier(
  baseKey: string,
  displayName: string,
): string | null {
  return PLAN_PERSONAS[baseKey] ?? getPlanPersona(displayName);
}

type BillingPeriod = "monthly" | "annual";

function getPlanCta(name: string, isCurrentPlan: boolean): string {
  if (isCurrentPlan) return "Plan actual";
  return PLAN_CTA[name.trim().toLowerCase()] ?? "Iniciar suscripción";
}

function BillingToggle({
  value,
  onChange,
}: {
  value: BillingPeriod;
  onChange: (next: BillingPeriod) => void;
}) {
  const segmentClass = (active: boolean) =>
    cn(
      `h-9 rounded-full px-4 font-k-display text-sm font-semibold tracking-[-0.01em] transition-colors ${FOCUS_RING_CLASS}`,
      active
        ? "bg-dash-ink text-dash-on-ink"
        : "text-dash-muted hover:text-dash-ink",
    );

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
      role="group"
      aria-label="Periodo de facturación"
    >
      <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-dash-line bg-dash-surface p-1">
        <button
          type="button"
          className={segmentClass(value === "monthly")}
          onClick={() => onChange("monthly")}
          aria-pressed={value === "monthly"}
        >
          Mensual
        </button>
        <span className="flex items-center gap-2">
          <button
            type="button"
            className={segmentClass(value === "annual")}
            onClick={() => onChange("annual")}
            aria-pressed={value === "annual"}
          >
            Anual
          </button>
        </span>
      </div>
      {value === "annual" && (
        <span className={`inline-flex h-6 items-center rounded-full px-2.5 font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] ${TONE_TILE_CLASS.green}`}>
          Ahorra 2 meses
        </span>
      )}
    </div>
  );
}

function PairedPlanCard({
  pair,
  billingPeriod,
  onSubscribe,
  isCurrentPlan,
  emphasized = false,
  showBtnStart = true,
}: {
  pair: SaasPlanPair;
  billingPeriod: BillingPeriod;
  onSubscribe?: (plan: SaasPlanItem) => void;
  isCurrentPlan?: boolean;
  /** Ink outline: the current plan, or the best seller when no paid plan is current. */
  emphasized?: boolean;
  showBtnStart?: boolean;
}) {
  const { user } = useUser();
  const { monthly, annual, displayName, baseKey } = pair;

  const planForMeta = annual ?? monthly;
  const isActive = planForMeta?.active ?? false;
  const bestSeller =
    monthly?.bestSeller === true || annual?.bestSeller === true;

  const persona = getPlanPersonaForTier(baseKey, displayName);

  const planToSubscribe: SaasPlanItem | null =
    billingPeriod === "annual" ? annual : monthly;
  const canSubscribe =
    planToSubscribe != null &&
    planToSubscribe.active &&
    planToSubscribe.cost > 0;

  /** Features del periodo visible (antes siempre prefería annual y el mensual no se veía). */
  const includedSource = planToSubscribe ?? monthly ?? annual;

  const savings = annualSavingsVsMonthly(monthly, annual);

  const leadLimit =
    planToSubscribe?.leadLimit ?? monthly?.leadLimit ?? annual?.leadLimit;

  let mainPrice = 0;
  let mainOldPrice: number | null = null;
  let currency = planForMeta?.currency ?? "MXN";
  let priceAria = "";
  let annualDisclaimer: string | null = null;

  if (billingPeriod === "monthly") {
    if (monthly) {
      mainPrice = monthly.cost;
      mainOldPrice = monthly.costOld ?? null;
      currency = monthly.currency;
      priceAria = `Precio del plan ${displayName} de Kadesh: ${formatPrice(monthly.cost, monthly.currency, monthly.frequency)} al mes en pesos mexicanos`;
      if (mainOldPrice != null && mainOldPrice > mainPrice) {
        priceAria = `Precio del plan ${displayName} de Kadesh: antes ${formatPrice(mainOldPrice, monthly.currency, monthly.frequency)}, ahora ${formatPrice(mainPrice, monthly.currency, monthly.frequency)} al mes en pesos mexicanos`;
      }
    }
  } else {
    if (annual) {
      mainPrice = annual.cost / 12;
      const monthlyList = monthly?.cost ?? null;
      const annualOldMonthly =
        annual.costOld != null ? annual.costOld / 12 : null;
      if (monthlyList != null && monthlyList > mainPrice + 0.005) {
        mainOldPrice = monthlyList;
      } else if (annualOldMonthly != null && annualOldMonthly > mainPrice) {
        mainOldPrice = annualOldMonthly;
      } else {
        mainOldPrice = null;
      }
      currency = annual.currency;
      priceAria = `Equivalente mensual del plan ${displayName} con pago anual: ${formatPrice(mainPrice, annual.currency, "monthly")} al mes; cobro anual ${formatPrice(annual.cost, annual.currency, annual.frequency)}`;
      if (mainOldPrice != null && mainOldPrice > mainPrice) {
        priceAria = `Equivalente mensual del plan ${displayName} con pago anual: antes ${formatPrice(mainOldPrice, annual.currency, "monthly")} al mes (precio mensual), ahora ${formatPrice(mainPrice, annual.currency, "monthly")} al mes; cobro anual ${formatPrice(annual.cost, annual.currency, annual.frequency)}`;
      }
      const payOnce = formatPrice(
        annual.cost,
        annual.currency,
        annual.frequency,
      );
      if (savings != null && savings > 0) {
        const saveFmt = formatPrice(savings, annual.currency, annual.frequency);
        annualDisclaimer = `Cobrado anualmente en un solo pago de ${payOnce}. Ahorras ${saveFmt} frente a 12 meses al precio mensual.`;
      } else {
        annualDisclaimer = `Cobrado anualmente en un solo pago de ${payOnce}.`;
      }
    }
  }

  const missingPlanCopy =
    billingPeriod === "monthly"
      ? "Facturación mensual no disponible para este plan."
      : "Facturación anual no disponible para este plan.";

  const effectiveCostForPerLead =
    billingPeriod === "annual" && annual
      ? annual.cost / 12
      : (monthly?.cost ?? annual?.cost ?? 0);
  const costPerLead = formatCostPerLead(
    effectiveCostForPerLead,
    leadLimit ?? null,
  );

  return (
    <div
      className={cn(
        CARD_CLASS,
        "flex flex-col",
        emphasized ? CARD_EMPHASIS_CLASS : "border-dash-line",
      )}
    >
      {bestSeller && (
        <div className={`absolute -top-3 left-6 sm:left-7 ${INK_CHIP_CLASS}`}>
          MÁS VENDIDO
        </div>
      )}
      {isCurrentPlan && (
        <div className="absolute top-4 right-4">
          <span className={INK_CHIP_CLASS}>
            Tu plan actual
          </span>
        </div>
      )}

      <div className="text-left">
        <h3 className={cn(PLAN_NAME_CLASS, isCurrentPlan && "pr-28")}>
          {displayName}
        </h3>
        {persona && (
          <p className={PERSONA_CLASS}>
            {persona}
          </p>
        )}
        {!isActive && !isCurrentPlan && (
          <span className={`mt-1.5 block ${META_CLASS}`}>
            No disponible
          </span>
        )}

        <div className="mt-5 min-h-[5.5rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${billingPeriod}-${displayName}-${mainPrice}-${mainOldPrice ?? 0}-${annual?.cost ?? 0}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {((billingPeriod === "monthly" && monthly) ||
                (billingPeriod === "annual" && annual)) && (
                <PlanPriceLine
                  price={mainPrice}
                  oldPrice={mainOldPrice}
                  currency={currency}
                  periodLabel="/ mes"
                  ariaLabel={priceAria}
                  align="left"
                />
              )}
              {((billingPeriod === "monthly" && !monthly) ||
                (billingPeriod === "annual" && !annual)) && (
                <p className="text-sm text-dash-muted">
                  {missingPlanCopy}
                </p>
              )}
              {billingPeriod === "annual" && annual && annualDisclaimer && (
                <p className="mt-2.5 max-w-[300px] text-xs leading-relaxed text-dash-muted">
                  {annualDisclaimer}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {leadLimit != null && (
          <p className={cn(CREDITS_TEXT_CLASS, "border-t border-dash-line pt-4")}>
            Cada mes tienes{" "}
            <strong className={CREDITS_STRONG_CLASS}>
              {leadLimit}
            </strong>{" "}
            créditos al mes para extraer leads. Kadesh AI administrada usa esa
            misma bolsa; con tu API key no descuenta.
          </p>
        )}
        {/*  {costPerLead && (
          <p className="mt-2 text-xs font-semibold text-orange-700 dark:text-orange-400">
            Solo {costPerLead} {currency} por lead
          </p>
        )} */}
      </div>

      <div className="mt-6">
        <PlanFeatureGroups features={includedSource?.planFeatures} />
      </div>

      {canSubscribe && onSubscribe && user?.id && showBtnStart && (
        <div className="mt-auto pt-8">
          <PlanCtaButton
            label={getPlanCta(displayName, isCurrentPlan ?? false)}
            primary={bestSeller}
            disabled={isCurrentPlan}
            onClick={() => planToSubscribe && onSubscribe(planToSubscribe)}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Tarjeta del plan Gratis: es una prueba de 7 días, no un plan gratis para siempre. Por eso
 * «$0 · 7 días» y no «$0.00 MXN /mes», y se llama «Gratis» aunque en el backend sea «Free».
 */
function FreePlanLayout({
  plan,
  isActive,
  isCurrentPlan,
}: {
  plan: SaasPlanItem;
  isActive: boolean;
  isCurrentPlan: boolean;
}) {
  const { user } = useUser();
  const credits = plan.leadLimit ?? 70;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className={PLAN_NAME_CLASS}>
            Gratis
          </h3>
          {!isActive && !isCurrentPlan && (
            <span className={`mt-1.5 block ${META_CLASS}`}>
              No disponible
            </span>
          )}
          <p
            aria-label="Plan Gratis de Kadesh: 0 pesos durante 7 días de prueba"
            className="mt-4 flex items-baseline gap-2"
          >
            <span className="font-k-display text-[2.6rem] font-extrabold leading-none tracking-[-0.045em] tabular-nums text-dash-ink sm:text-[2.85rem]">
              $0
            </span>
            <span className="font-k-mono text-[0.7rem] uppercase tracking-[0.06em] text-dash-muted">
              · 7 días
            </span>
          </p>
        </div>
        {!isCurrentPlan && (
          <span className={`inline-flex h-6 shrink-0 items-center rounded-full px-2.5 font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] ${TONE_TILE_CLASS.green}`}>
            Sin tarjeta
          </span>
        )}
      </div>

      <p className="max-w-2xl text-base leading-relaxed text-dash-soft">
        Prueba Kadesh completo durante 7 días, con {credits} créditos para
        sacar prospectos y usar {KADESH_URIM_AI_NAME}.
      </p>

      <div className="rounded-2xl bg-dash-surface-2 px-4 py-3.5 sm:px-5">
        <p className="font-k-display text-[0.95rem] font-bold tracking-[-0.01em] text-dash-ink">
          Todo Kadesh, sin límites de funciones.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-dash-muted">
          Usas lo mismo que en los planes de pago. Lo único que cuenta son tus{" "}
          {credits} créditos: 1 por cada prospecto que extraes; el resumen
          diario de {KADESH_URIM_AI_NAME} usa unos 4.
        </p>
      </div>

      <PlanFeatureGroups
        features={plan.planFeatures}
        highlightLabel="Incluido en tu prueba"
        layout="grid"
      />

      {/* Solo visitantes: quien ya tiene cuenta no necesita registrarse. Mismo texto que el botón principal de la landing. */}
      {!user?.id && (
        <div className="flex flex-col items-stretch gap-3 border-t border-dash-line pt-5 sm:flex-row sm:items-center sm:gap-4">
          <PillButton href={Routes.auth.register} size="sm" fullWidthOnPhone>
            Probar gratis 7 días
          </PillButton>
          <p className="text-center font-k-mono text-[0.7rem] uppercase tracking-[0.06em] text-dash-muted sm:text-left">
            Sin tarjeta · Sin compromiso
          </p>
        </div>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  onSubscribe,
  isCurrentPlan,
  isVertical = true,
  showBtnStart = true,
}: {
  plan: SaasPlanItem;
  onSubscribe?: (plan: SaasPlanItem) => void;
  isCurrentPlan?: boolean;
  isVertical?: boolean;
  showBtnStart?: boolean;
}) {
  const isActive = plan.active;
  const { user } = useUser();

  const persona = getPlanPersona(plan.name);
  const costPerLead = formatCostPerLead(plan.cost, plan.leadLimit);

  const headerBlock = (
    <>
      <div className="text-left">
        <h3 className={cn(PLAN_NAME_CLASS, isCurrentPlan && "pr-28")}>
          {plan.name}
        </h3>
        {persona && (
          <p className={PERSONA_CLASS}>
            {persona}
          </p>
        )}
        {!isActive && !isCurrentPlan && (
          <span className={`mt-1.5 block ${META_CLASS}`}>
            No disponible
          </span>
        )}
        <div className="mt-5">
          <PlanPriceLine
            price={plan.cost}
            oldPrice={plan.costOld}
            currency={plan.currency}
            periodLabel={`/${formatPeriod(plan.frequency)}`}
            ariaLabel={getPriceAriaLabel(plan)}
            align="left"
          />
        </div>
        {plan.leadLimit != null && (
          <p className={cn(CREDITS_TEXT_CLASS, "border-t border-dash-line pt-4")}>
            Cada mes tienes{" "}
            <strong className={CREDITS_STRONG_CLASS}>
              {plan.leadLimit}
            </strong>{" "}
            créditos al mes para extraer leads. Kadesh AI administrada usa esa
            misma bolsa; con tu API key no descuenta.
          </p>
        )}
        {/*   {costPerLead && (
          <p className="mt-2 text-xs font-semibold text-orange-700 dark:text-orange-400">
            Solo {costPerLead} {plan.currency} por lead
          </p>
        )} */}
      </div>

      <div className={isVertical ? "mt-6" : undefined}>
        <PlanFeatureGroups features={plan.planFeatures} />
      </div>

      {isActive &&
        onSubscribe &&
        plan.cost !== 0 &&
        user?.id &&
        showBtnStart && (
          <PlanCtaButton
            label={getPlanCta(plan.name, isCurrentPlan ?? false)}
            primary={plan.bestSeller === true}
            disabled={isCurrentPlan}
            onClick={() => onSubscribe(plan)}
            className="mt-8"
          />
        )}
    </>
  );

  return (
    <div
      className={cn(
        CARD_CLASS,
        isCurrentPlan ? CARD_EMPHASIS_CLASS : "border-dash-line",
      )}
    >
      {plan.bestSeller === true && (
        <div className={`absolute -top-3 left-6 sm:left-7 ${INK_CHIP_CLASS}`}>
          MÁS VENDIDO
        </div>
      )}
      {isCurrentPlan && (
        <div className="absolute top-4 right-4">
          <span className={INK_CHIP_CLASS}>
            Tu plan actual
          </span>
        </div>
      )}

      {isVertical ? (
        headerBlock
      ) : plan.cost === 0 ? (
        <FreePlanLayout
          plan={plan}
          isActive={isActive}
          isCurrentPlan={isCurrentPlan ?? false}
        />
      ) : (
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
          <div className="flex-1 shrink-0">
            <div className="text-left">
              <h3 className={PLAN_NAME_CLASS}>
                {plan.name}
              </h3>
              {persona && (
                <p className={PERSONA_CLASS}>
                  {persona}
                </p>
              )}
              {!isActive && !isCurrentPlan && (
                <span className={`mt-1.5 block ${META_CLASS}`}>
                  No disponible
                </span>
              )}
              <div className="mt-5">
                <PlanPriceLine
                  price={plan.cost}
                  oldPrice={plan.costOld}
                  currency={plan.currency}
                  periodLabel={`/${formatPeriod(plan.frequency)}`}
                  ariaLabel={getPriceAriaLabel(plan)}
                  align="left"
                />
              </div>
              {plan.leadLimit != null && plan.cost !== 0 && (
                <p className={CREDITS_TEXT_CLASS}>
                  Cada mes tienes{" "}
                  <strong className={CREDITS_STRONG_CLASS}>
                    {plan.leadLimit}
                  </strong>{" "}
                  créditos/mes. Kadesh AI administrada usa esa misma bolsa.
                </p>
              )}
              {/*  {costPerLead && (
                <p className="mt-2 text-xs font-semibold text-orange-700 dark:text-orange-400">
                  Solo {costPerLead} {plan.currency} por lead
                </p>
              )} */}
              {plan.cost === 0 && (
                <div className="mt-2 flex flex-col gap-2">
                  <p className={`inline-flex h-7 w-fit items-center rounded-full px-3 text-sm font-semibold ${TONE_TILE_CLASS.green}`}>
                    Prueba gratuita de 7 días
                  </p>
                  {plan.leadLimit != null && (
                    <p className="text-xs font-semibold text-tint-green-fg">
                      Incluye{" "}
                      <strong className={CREDITS_STRONG_CLASS}>
                        {plan.leadLimit}
                      </strong>{" "}
                      créditos en el periodo de prueba
                    </p>
                  )}
                </div>
              )}
            </div>

            {isActive && onSubscribe && plan.cost !== 0 && (
              <PlanCtaButton
                label={getPlanCta(plan.name, isCurrentPlan ?? false)}
                primary={plan.bestSeller === true}
                disabled={isCurrentPlan}
                onClick={() => onSubscribe(plan)}
                className="mt-6"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <PlanFeatureGroups features={plan.planFeatures} />
          </div>
        </div>
      )}
    </div>
  );
}

export interface PlansSectionProps {
  /** Hide "Volver a Ventas" link (e.g. on landing page). */
  hideBackLink?: boolean;
  /** Texto pequeño sobre el título (en la home: la pregunta que leen buscadores). */
  sectionEyebrow?: string;
  /** Override section title. */
  sectionTitle?: string;
  /** Override section subtitle. */
  sectionSubtitle?: string;
  /** Heading level for the section title (use h2 when the page already has an h1). */
  sectionHeadingLevel?: "h1" | "h2";
  /** Optional id for the section title element (aria-labelledby). */
  sectionTitleId?: string;
  showBtnStart?: boolean;
  /** Skip the built-in title block when the page renders its own heading (the home, brand v2). */
  hideHeader?: boolean;
}

export default function PlansSection({
  hideBackLink = false,
  sectionEyebrow,
  sectionTitle = "Planes y precios",
  sectionSubtitle = "Planes a la medida de tu empresa",
  sectionHeadingLevel = "h1",
  sectionTitleId,
  showBtnStart = true,
  hideHeader = false,
}: PlansSectionProps = {}) {
  const router = useRouter();
  const { subscription } = useSubscription();
  const { data, loading, error } =
    useStableQuery<SaasPlansResponse>(SAAS_PLANS_QUERY);
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("annual");

  const plans = data?.saasPlans ?? [];
  const currentPlanName = subscription?.planName?.trim() ?? null;

  const freePlan = plans.find((p) => p.cost === 0);
  const paidPlans = plans.filter((p) => p.cost > 0);
  const planPairs = groupPaidPlansIntoPairs(paidPlans).sort(
    (a, b) => sortKeyForPair(a) - sortKeyForPair(b),
  );

  // Ink outline goes to the current paid plan; with none, to the best seller.
  const hasCurrentPaidPlan = planPairs.some((pair) =>
    isCurrentPlanForPair(currentPlanName, pair),
  );

  const handleSubscribe = (plan: SaasPlanItem) => {
    router.push(Routes.panelPlanSubscribe(plan.id));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {!hideBackLink && (
        <div className="mb-6">
          <Link
            href={`${Routes.panel}?tab=clientes`}
            className={`inline-flex items-center gap-1.5 rounded-full text-sm text-dash-muted transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            Volver a Clientes
          </Link>
        </div>
      )}

      {!hideHeader && (
        <section
          id="planes"
          className="text-center"
          aria-labelledby={sectionTitleId}
        >
          {sectionEyebrow && (
            <p className={`mb-3 ${META_CLASS}`}>
              {sectionEyebrow}
            </p>
          )}
          {sectionHeadingLevel === "h2" ? (
            <h2
              id={sectionTitleId}
              className="font-k-display text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance text-dash-ink"
            >
              {sectionTitle}
            </h2>
          ) : (
            <h1
              id={sectionTitleId}
              className="font-k-display text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance text-dash-ink"
            >
              {sectionTitle}
            </h1>
          )}
          <p className="mt-3 text-dash-muted">
            {sectionSubtitle}
          </p>
        </section>
      )}

      {loading && (
        <div className="flex justify-center py-16">
          <span className="size-10 animate-spin rounded-full border-2 border-dash-ink border-t-transparent motion-reduce:animate-none" />
        </div>
      )}

      {error && (
        <div className={`rounded-2xl p-4 text-sm ${TONE_TILE_CLASS.red}`}>
          No se pudieron cargar los planes. Intenta de nuevo más tarde.
        </div>
      )}

      {plans.length === 0 && !loading && (
        <div className="rounded-[24px] border border-dash-line bg-dash-surface-2 p-8 text-center text-dash-muted">
          No hay planes disponibles.
        </div>
      )}

      {plans.length > 0 && (
        <div className="space-y-8">
          {paidPlans.length > 0 && (
            <>
              <div className="flex justify-center pt-2">
                <BillingToggle
                  value={billingPeriod}
                  onChange={setBillingPeriod}
                />
              </div>
              <div className="mx-auto grid max-w-5xl gap-5 pt-3 sm:grid-cols-2 lg:grid-cols-3">
                {planPairs.map((pair) => {
                  const isCurrent = isCurrentPlanForPair(currentPlanName, pair);
                  const isBestSeller =
                    pair.monthly?.bestSeller === true ||
                    pair.annual?.bestSeller === true;
                  return (
                    <PairedPlanCard
                      key={pair.baseKey}
                      pair={pair}
                      billingPeriod={billingPeriod}
                      onSubscribe={handleSubscribe}
                      isCurrentPlan={isCurrent}
                      emphasized={isCurrent || (!hasCurrentPaidPlan && isBestSeller)}
                      showBtnStart={showBtnStart}
                    />
                  );
                })}
              </div>
            </>
          )}

          {freePlan && paidPlans.length > 0 && (
            <div className="mx-auto max-w-5xl">
              <PlanCard
                plan={freePlan}
                onSubscribe={freePlan.active ? handleSubscribe : undefined}
                isCurrentPlan={
                  currentPlanName != null &&
                  freePlan.name.trim().toLowerCase() ===
                    currentPlanName.toLowerCase()
                }
                isVertical={false}
                showBtnStart={showBtnStart}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
