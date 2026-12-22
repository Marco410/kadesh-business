"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { Routes } from "kadesh/core/routes";
import {
  Accent,
  BigStat,
  Container,
  DISPLAY_CLASS,
  LEAD_CLASS,
  MonoMeta,
  PillButton,
  TILE_TITLE_CLASS,
} from "kadesh/components/brand";
import { PRICING_PLAN_OFFERS } from "kadesh/components/pricing/constants";
import {
  SAAS_PLANS_QUERY,
  type SaasPlansResponse,
  type SaasPlanItem,
} from "kadesh/components/profile/sales/queries";

const MONTHS_RECURRING = 12;
const ANNUAL_COMMISSION_PCT = 0.15;

/** Centavos solo cuando los hay: $79.80 de comisión, pero $798 en los ejemplos. */
function formatCurrency(amount: number, currency = "MXN"): string {
  const hasCents = !Number.isInteger(Math.round(amount * 100) / 100);
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Precio de lista mensual mientras `saasPlans` no responde (SSR, carga o error).
 * Sin esto la calculadora salía en $0 al cargar, sobre todo en celular.
 */
function listPriceMxn(slug: "starter" | "pro" | "agencia"): number {
  return (
    PRICING_PLAN_OFFERS.find((offer) => offer.name.toLowerCase() === `plan ${slug}`)
      ?.price ?? 0
  );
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

function getPlanPairBySlug(
  plans: SaasPlanItem[],
  slug: "starter" | "pro" | "agencia",
): { monthly: SaasPlanItem | null; annual: SaasPlanItem | null } {
  const base = plans.filter((p) => normalizePlanBaseKey(p.name) === slug);
  return {
    monthly: base.find((p) => isMonthlyFrequency(p.frequency)) ?? null,
    annual: base.find((p) => isAnnualFrequency(p.frequency)) ?? null,
  };
}

type PlanCardProps = {
  name: string;
  /** Monthly and annual list price, shown as a mono spec line under the plan name. */
  priceLine: string;
  badge?: string;
  /** Ink card for the best-selling plan; the rest sit on surface. */
  featured?: boolean;
  bullets: ReactNode;
  example: ReactNode;
};

/** One plan's commissions (first payment, recurring, annual) and its worked example. */
function PlanCommissionCard({ name, priceLine, badge, featured = false, bullets, example }: PlanCardProps) {
  return (
    <article
      className={`flex flex-col rounded-k-card p-6 sm:p-7 ${
        featured ? "bg-k-ink text-k-on-ink" : "border border-k-line bg-k-surface text-k-ink shadow-k-soft"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={TILE_TITLE_CLASS}>{name}</h3>
        {badge ? (
          <span className="rounded-full bg-k-accent px-3 py-1 font-k-display text-[0.78rem] font-semibold text-[#141414]">
            {badge}
          </span>
        ) : null}
      </div>
      <MonoMeta className={`mt-2 ${featured ? "!text-current opacity-70" : ""}`}>{priceLine}</MonoMeta>
      <ul className={`mt-5 space-y-2.5 text-[0.95rem] leading-relaxed ${featured ? "opacity-90" : "text-k-ink-body"}`}>
        {bullets}
      </ul>
      <div
        className={`mt-6 rounded-[1.25rem] p-4.5 text-[0.95rem] leading-relaxed lg:mt-auto ${
          featured ? "bg-white/10 dark:bg-black/10" : "bg-k-tile"
        }`}
      >
        {example}
      </div>
    </article>
  );
}

/** "Ejemplo" box inside a plan card: first month, monthly for 12 months and annual sales. */
function PlanExample({
  count,
  planLabel,
  firstMonth,
  monthly,
  annual,
}: {
  count: number;
  planLabel: string;
  firstMonth: string;
  monthly: string;
  annual: string | null;
}) {
  return (
    <>
      <p className="font-k-display font-semibold">Ejemplo</p>
      <p className="mt-1">
        Si vendes <strong>{count} planes {planLabel}</strong>:
      </p>
      <ul className="mt-2 space-y-1">
        <li>
          <strong>Primer mes</strong>: {firstMonth}
        </li>
        <li>
          <strong>Ingreso mensual</strong>: {monthly} durante {MONTHS_RECURRING} meses
        </li>
        {annual ? (
          <li>
            <strong>Ventas anuales</strong>: {annual} ({count} ventas × 15%)
          </li>
        ) : null}
      </ul>
    </>
  );
}

export default function ReferralSection() {
  const { data } = useStableQuery<SaasPlansResponse>(SAAS_PLANS_QUERY);
  const { starter, pro, agencia } = useMemo(() => {
    const plans = data?.saasPlans ?? [];
    return {
      starter: getPlanPairBySlug(plans, "starter"),
      pro: getPlanPairBySlug(plans, "pro"),
      agencia: getPlanPairBySlug(plans, "agencia"),
    };
  }, [data]);

  const starterCurrency = starter.monthly?.currency ?? starter.annual?.currency ?? "MXN";
  const proCurrency = pro.monthly?.currency ?? pro.annual?.currency ?? "MXN";
  const agenciaCurrency = agencia.monthly?.currency ?? agencia.annual?.currency ?? "MXN";

  const starterUpfrontRate = (starter.monthly?.referralUpfrontCommissionPct ?? 20) / 100;
  const starterRecurringRate = (starter.monthly?.referralRecurringCommissionPct ?? 10) / 100;
  const proUpfrontRate = (pro.monthly?.referralUpfrontCommissionPct ?? 20) / 100;
  const proRecurringRate = (pro.monthly?.referralRecurringCommissionPct ?? 10) / 100;
  const agenciaUpfrontRate = (agencia.monthly?.referralUpfrontCommissionPct ?? 20) / 100;
  const agenciaRecurringRate = (agencia.monthly?.referralRecurringCommissionPct ?? 10) / 100;

  const starterMonthlyCost = starter.monthly?.cost ?? listPriceMxn("starter");
  const proMonthlyCost = pro.monthly?.cost ?? listPriceMxn("pro");
  const agenciaMonthlyCost = agencia.monthly?.cost ?? listPriceMxn("agencia");

  const starterFirst = starterMonthlyCost * starterUpfrontRate;
  const starterRecurring = starterMonthlyCost * starterRecurringRate;
  const starterAnnualCommission = starter.annual ? starter.annual.cost * ANNUAL_COMMISSION_PCT : 0;

  const proFirst = proMonthlyCost * proUpfrontRate;
  const proRecurring = proMonthlyCost * proRecurringRate;
  const proAnnualCommission = pro.annual ? pro.annual.cost * ANNUAL_COMMISSION_PCT : 0;

  const agenciaFirst = agenciaMonthlyCost * agenciaUpfrontRate;
  const agenciaRecurring = agenciaMonthlyCost * agenciaRecurringRate;
  const agenciaAnnualCommission = agencia.annual ? agencia.annual.cost * ANNUAL_COMMISSION_PCT : 0;

  const starterExampleFirstMonth = starterFirst * 10;
  const starterExampleMonthly = starterRecurring * 10;
  const starterExampleAnnual = starterAnnualCommission * 10;

  const proExampleFirstMonth = proFirst * 10;
  const proExampleMonthly = proRecurring * 10;
  const proExampleAnnual = proAnnualCommission * 10;

  const agenciaExampleFirstMonth = agenciaFirst * 5;
  const agenciaExampleMonthly = agenciaRecurring * 5;
  const agenciaExampleAnnual = agenciaAnnualCommission * 5;

  const comboFirstMonth = starterFirst * 4 + proFirst * 4 + agenciaFirst * 2;
  const comboMonthly = starterRecurring * 4 + proRecurring * 4 + agenciaRecurring * 2;
  const comboAnnual =
    starterAnnualCommission * 4 + proAnnualCommission * 4 + agenciaAnnualCommission * 2;

  const starterPriceLine = [
    `Mensual: ${formatCurrency(starterMonthlyCost, starterCurrency)} / mes`,
    starter.annual ? `Anual: ${formatCurrency(starter.annual.cost, starterCurrency)} / año (pago único)` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const proPriceLine = [
    `Mensual: ${formatCurrency(proMonthlyCost, proCurrency)} / mes`,
    pro.annual ? `Anual: ${formatCurrency(pro.annual.cost, proCurrency)} / año (pago único)` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const agenciaPriceLine = [
    `Mensual: ${formatCurrency(agenciaMonthlyCost, agenciaCurrency)} / mes`,
    agencia.annual ? `Anual: ${formatCurrency(agencia.annual.cost, agenciaCurrency)} / año (pago único)` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const upfrontPct = Math.round(starterUpfrontRate * 100);
  const recurringPct = Math.round(starterRecurringRate * 100);
  const comboBoxClass = "rounded-[1.25rem] bg-k-tile p-4.5 text-[0.95rem] leading-relaxed text-k-ink-body";
  const comboTotalClass = "mt-3 border-t border-k-line pt-3 font-k-display text-[1.05rem] font-semibold text-k-ink";

  return (
    <section id="referidos" aria-labelledby="referidos-title" className="scroll-mt-24">
      {/* Hero: the deal in one sentence and the one big figure. */}
      <header className="pb-10 pt-28 lg:pb-14 lg:pt-40">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
            <div>
              <h1 id="referidos-title" className={`${DISPLAY_CLASS} text-k-ink`}>
                Programa de <Accent>referidos</Accent> KADESH
              </h1>
              <p className={`${LEAD_CLASS} mt-5.5`}>
                Gana comisiones recurrentes por cada negocio que refieras a KADESH. Te pagamos el{" "}
                {upfrontPct}% del primer pago y el {recurringPct}% mes a mes mientras tus referidos sigan
                activos (hasta {MONTHS_RECURRING} meses).
              </p>
              <PillButton href={Routes.auth.register} fullWidthOnPhone className="mt-7">
                Crear cuenta y obtener mi enlace
              </PillButton>
            </div>
            <div className="rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-8">
              <BigStat
                value={`${upfrontPct}%`}
                label={
                  <MonoMeta>
                    del primer pago · {recurringPct}% mensual · hasta {MONTHS_RECURRING} meses
                  </MonoMeta>
                }
              />
            </div>
          </div>
        </Container>
      </header>

      {/* Commissions per plan. */}
      <div className="pb-6 lg:pb-10">
        <Container>
          <h2 className="sr-only">Comisiones por plan</h2>
          <div className="grid gap-3 lg:grid-cols-3">
            <PlanCommissionCard
              name="Plan Starter"
              priceLine={starterPriceLine}
              bullets={
                <>
                  <li>
                    <strong>Primer pago ({Math.round(starterUpfrontRate * 100)}%)</strong>: ganas{" "}
                    <span className="font-semibold">{formatCurrency(starterFirst, starterCurrency)}</span> por
                    cada venta.
                  </li>
                  <li>
                    <strong>Ingreso recurrente ({Math.round(starterRecurringRate * 100)}%)</strong>: recibes{" "}
                    <span className="font-semibold">{formatCurrency(starterRecurring, starterCurrency)} / mes</span>{" "}
                    mientras el cliente siga activo (hasta {MONTHS_RECURRING} meses).
                  </li>
                  {starter.annual && (
                    <li>
                      <strong>Paquete anual (15%)</strong>: ganas{" "}
                      <span className="font-semibold">
                        {formatCurrency(starterAnnualCommission, starterCurrency)}
                      </span>{" "}
                      por venta anual (pago único).
                    </li>
                  )}
                </>
              }
              example={
                <PlanExample
                  count={10}
                  planLabel="Starter"
                  firstMonth={formatCurrency(starterExampleFirstMonth, starterCurrency)}
                  monthly={formatCurrency(starterExampleMonthly, starterCurrency)}
                  annual={starter.annual ? formatCurrency(starterExampleAnnual, starterCurrency) : null}
                />
              }
            />

            <PlanCommissionCard
              name="Plan Pro"
              priceLine={proPriceLine}
              badge="Más vendido"
              featured
              bullets={
                <>
                  <li>
                    <strong>Primer pago ({Math.round(proUpfrontRate * 100)}%)</strong>: ganas{" "}
                    <span className="font-semibold">{formatCurrency(proFirst, proCurrency)}</span> por cada
                    venta.
                  </li>
                  <li>
                    <strong>Ingreso recurrente ({Math.round(proRecurringRate * 100)}%)</strong>: recibes{" "}
                    <span className="font-semibold">{formatCurrency(proRecurring, proCurrency)} / mes</span>.
                  </li>
                  {pro.annual && (
                    <li>
                      <strong>Paquete anual (15%)</strong>: ganas{" "}
                      <span className="font-semibold">{formatCurrency(proAnnualCommission, proCurrency)}</span>{" "}
                      por venta anual (pago único).
                    </li>
                  )}
                </>
              }
              example={
                <PlanExample
                  count={10}
                  planLabel="Pro"
                  firstMonth={formatCurrency(proExampleFirstMonth, proCurrency)}
                  monthly={formatCurrency(proExampleMonthly, proCurrency)}
                  annual={pro.annual ? formatCurrency(proExampleAnnual, proCurrency) : null}
                />
              }
            />

            <PlanCommissionCard
              name="Plan Agencia"
              priceLine={agenciaPriceLine}
              bullets={
                <>
                  <li>
                    <strong>Primer pago ({Math.round(agenciaUpfrontRate * 100)}%)</strong>: ganas{" "}
                    <span className="font-semibold">{formatCurrency(agenciaFirst, agenciaCurrency)}</span> por
                    cada venta.
                  </li>
                  <li>
                    <strong>Ingreso recurrente ({Math.round(agenciaRecurringRate * 100)}%)</strong>: recibes{" "}
                    <span className="font-semibold">{formatCurrency(agenciaRecurring, agenciaCurrency)} / mes</span>.
                  </li>
                  {agencia.annual && (
                    <li>
                      <strong>Paquete anual (15%)</strong>: ganas{" "}
                      <span className="font-semibold">
                        {formatCurrency(agenciaAnnualCommission, agenciaCurrency)}
                      </span>{" "}
                      por venta anual (pago único).
                    </li>
                  )}
                </>
              }
              example={
                <PlanExample
                  count={5}
                  planLabel="Agencia"
                  firstMonth={formatCurrency(agenciaExampleFirstMonth, agenciaCurrency)}
                  monthly={formatCurrency(agenciaExampleMonthly, agenciaCurrency)}
                  annual={agencia.annual ? formatCurrency(agenciaExampleAnnual, agenciaCurrency) : null}
                />
              }
            />
          </div>
        </Container>
      </div>

      {/* A seller's month, and the income potential on the dark band. */}
      <div className="pb-18 pt-3 lg:pb-30">
        <Container>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-stretch">
            <div className="min-w-0 rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-8">
              <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>Ejemplo real de ingresos de un vendedor</h3>
              <p className="mt-3 text-k-ink-body">Si en un mes vendes:</p>
              <MonoMeta className="mt-2">4 planes Starter · 4 planes Pro · 2 planes Agencia</MonoMeta>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className={comboBoxClass}>
                  <p className="font-k-display font-semibold text-k-ink">Ingresos primer mes</p>
                  <p className="mt-1.5">
                    Starter: 4 × {formatCurrency(starterFirst, starterCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(starterFirst * 4, starterCurrency)}</strong>
                  </p>
                  <p>
                    Pro: 4 × {formatCurrency(proFirst, proCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(proFirst * 4, proCurrency)}</strong>
                  </p>
                  <p>
                    Agencia: 2 × {formatCurrency(agenciaFirst, agenciaCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(agenciaFirst * 2, agenciaCurrency)}</strong>
                  </p>
                  <p className={comboTotalClass}>Total primer mes: {formatCurrency(comboFirstMonth, starterCurrency)}</p>
                </div>
                <div className={comboBoxClass}>
                  <p className="font-k-display font-semibold text-k-ink">Ingreso recurrente mensual</p>
                  <p className="mt-1.5">
                    Starter: 4 × {formatCurrency(starterRecurring, starterCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(starterRecurring * 4, starterCurrency)}</strong>
                  </p>
                  <p>
                    Pro: 4 × {formatCurrency(proRecurring, proCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(proRecurring * 4, proCurrency)}</strong>
                  </p>
                  <p>
                    Agencia: 2 × {formatCurrency(agenciaRecurring, agenciaCurrency)} ={" "}
                    <strong className="text-k-ink">{formatCurrency(agenciaRecurring * 2, agenciaCurrency)}</strong>
                  </p>
                  <p className={comboTotalClass}>Total mensual: {formatCurrency(comboMonthly, starterCurrency)}</p>
                  <p className="mt-1 text-sm text-k-ink-muted">
                    Mientras los clientes sigan activos durante {MONTHS_RECURRING} meses.
                  </p>
                </div>
                {(starter.annual || pro.annual || agencia.annual) && (
                  <div className={`${comboBoxClass} sm:col-span-2`}>
                    <p className="font-k-display font-semibold text-k-ink">Ingresos por planes anuales (15%)</p>
                    <p className="mt-1 text-sm text-k-ink-muted">
                      Comisión única por cada venta anual (sin recurrencia).
                    </p>
                    <div className="mt-2">
                      {starter.annual && (
                        <p>
                          Starter anual: 4 × {formatCurrency(starterAnnualCommission, starterCurrency)} ={" "}
                          <strong className="text-k-ink">
                            {formatCurrency(starterAnnualCommission * 4, starterCurrency)}
                          </strong>
                        </p>
                      )}
                      {pro.annual && (
                        <p>
                          Pro anual: 4 × {formatCurrency(proAnnualCommission, proCurrency)} ={" "}
                          <strong className="text-k-ink">{formatCurrency(proAnnualCommission * 4, proCurrency)}</strong>
                        </p>
                      )}
                      {agencia.annual && (
                        <p>
                          Agencia anual: 2 × {formatCurrency(agenciaAnnualCommission, agenciaCurrency)} ={" "}
                          <strong className="text-k-ink">
                            {formatCurrency(agenciaAnnualCommission * 2, agenciaCurrency)}
                          </strong>
                        </p>
                      )}
                    </div>
                    <p className={comboTotalClass}>
                      Total anual (pago único): {formatCurrency(comboAnnual, starterCurrency)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="relative isolate flex flex-col overflow-hidden rounded-k-stage bg-[#141414] p-7 text-[#cfccc8] sm:p-10">
              <div
                aria-hidden
                className="absolute -bottom-1/3 -right-1/4 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
              />
              <h3 className={`${TILE_TITLE_CLASS} text-white`}>Potencial de ingresos</h3>
              <p className="mt-3 leading-relaxed">
                Con los precios actuales de los planes, un vendedor que mantenga{" "}
                <strong className="font-semibold text-white">30-40 clientes activos</strong> puede ganar
                fácilmente:
              </p>
              <p className="mt-6 font-k-display text-[clamp(2rem,4.5vw,2.9rem)] font-bold leading-[1.02] tracking-[-0.04em] tabular-nums text-white">
                {formatCurrency((starterRecurring + proRecurring + agenciaRecurring) * 10, starterCurrency)} –{" "}
                {formatCurrency((starterRecurring + proRecurring + agenciaRecurring) * 15, starterCurrency)}{" "}
                <span className="text-[0.5em] tracking-[-0.02em] text-k-accent">MXN mensuales</span>
              </p>
              <p className="mt-4 leading-relaxed">
                solo en comisiones recurrentes, además de las comisiones por nuevas ventas.
              </p>
              <p className="mt-6 border-t border-[#2c2c2c] pt-5 text-sm leading-relaxed text-[#9a9793] lg:mt-auto">
                Las comisiones se calculan sobre el precio listado del plan y se pagan mientras la suscripción del
                cliente se mantenga activa y al corriente (hasta {MONTHS_RECURRING} meses por cliente).
              </p>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
