import { gql } from "@apollo/client";

/**
 * Planes de Kadesh POS (`SaasPlan` con `app: pos`): tres tamaños, cada uno mensual y anual. Los
 * cobros nuevos usan `stripePriceId`; quien ya contrató conserva su precio en Stripe. La lista de
 * lo que incluye (`planFeatures`) es solo texto: los límites reales dependen del tamaño
 * (`POS_TIER_LIMITS` en kadesh-back).
 */

const POS_PLAN_FIELDS = gql`
  fragment AdminPosPlanFields on SaasPlan {
    id
    name
    posTier
    cost
    costOld
    currency
    frequency
    planFeatures
    active
    bestSeller
    stripePriceId
    stripeProductId
    updatedAt
  }
`;

export const ADMIN_POS_PLANS_QUERY = gql`
  query AdminPosPlans {
    saasPlans(where: { app: { equals: "pos" } }, orderBy: [{ cost: asc }], take: 50) {
      ...AdminPosPlanFields
    }
  }
  ${POS_PLAN_FIELDS}
`;

/** Cuántos negocios tienen contratado un plan; se pide solo al abrir su editor. */
export const ADMIN_POS_PLAN_USAGE_QUERY = gql`
  query AdminPosPlanUsage($planId: ID!) {
    saasCompanyAppsCount(
      where: {
        app: { equals: "pos" }
        status: { in: ["active", "grace"] }
        plan: { id: { equals: $planId } }
      }
    )
  }
`;

/** En lote: lo que incluye un plan se guarda junto con los demás planes que lo comparten. */
export const ADMIN_UPDATE_POS_PLANS_MUTATION = gql`
  mutation AdminUpdatePosPlans($data: [SaasPlanUpdateArgs!]!) {
    updateSaasPlans(data: $data) {
      ...AdminPosPlanFields
    }
  }
  ${POS_PLAN_FIELDS}
`;

export type AdminPosPlan = {
  id: string;
  name: string | null;
  posTier: string | null;
  cost: number | null;
  costOld: number | null;
  currency: string | null;
  frequency: string | null;
  planFeatures: unknown;
  active: boolean | null;
  bestSeller: boolean | null;
  stripePriceId: string | null;
  stripeProductId: string | null;
  updatedAt: string | null;
};

export type PosPlanUpdate = { where: { id: string }; data: Record<string, unknown> };

/** Un renglón de `planFeatures`. Puede traer más campos; se conservan al guardar. */
export type PosPlanFeature = { key: string; name: string; included?: boolean; [extra: string]: unknown };

export const POS_TIER_LABELS: Record<string, string> = { basic: "Básico", pro: "Pro", business: "Negocio" };

/** Un plan sin tamaño cuenta como Pro, igual que en el back. */
export const planTier = (plan: AdminPosPlan) => plan.posTier || "pro";

/** Copia de `MAX_PLAN_FEATURES` de kadesh-pos (src/lib/plan-features.ts): se cambian juntas. */
export const POS_VISIBLE_FEATURES = 30;

export function planFeatures(plan: AdminPosPlan): PosPlanFeature[] {
  if (!Array.isArray(plan.planFeatures)) return [];
  return plan.planFeatures.filter(
    (item): item is PosPlanFeature => Boolean(item) && typeof item === "object" && typeof item.key === "string",
  );
}

/** Lo que está igual en todos los planes visibles. Con menos de dos no hay nada que compartir. */
export function sharedFeatures(plans: AdminPosPlan[]): PosPlanFeature[] {
  const [first, ...rest] = plans.filter((plan) => plan.active).map(planFeatures);
  if (!first || rest.length === 0) return [];
  return first.filter((item) =>
    rest.every((list) => list.some((other) => other.key === item.key && other.name === item.name)),
  );
}

/** Lo que distingue a un plan del resto. */
export function ownFeatures(plan: AdminPosPlan, shared: PosPlanFeature[]): PosPlanFeature[] {
  const keys = new Set(shared.map((item) => item.key));
  return planFeatures(plan).filter((item) => !keys.has(item.key));
}

export function cleanFeatures(items: PosPlanFeature[]): PosPlanFeature[] {
  return items.map((item) => ({ ...item, name: item.name.trim() })).filter((item) => item.name);
}

export const sameFeatures = (a: PosPlanFeature[], b: PosPlanFeature[]) => JSON.stringify(a) === JSON.stringify(b);
