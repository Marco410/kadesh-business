"use client";

import { useState, type ReactNode } from "react";
import { useLazyQuery, useQuery } from "@apollo/client";
import type { IconSvgElement } from "@hugeicons/react";
import { CheckListIcon, Money03Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import AdminStripeCheckDialog from "../AdminStripeCheckDialog";
import { adminErrorText } from "../errors";
import { STRIPE_PLAN_CHECK_QUERY, type StripePlanCheckResponse } from "../queries";
import { AdminButton, AdminModal, adminInputClass, adminLabelClass, formatMoney, formatPlanFrequency } from "../ui";
import PosFeatureListEditor from "./PosFeatureListEditor";
import { LABEL_CLASS, optionClass } from "./posStyles";
import {
  ADMIN_POS_PLAN_USAGE_QUERY,
  POS_TIER_LABELS,
  cleanFeatures,
  ownFeatures,
  planTier,
  sameFeatures,
  type AdminPosPlan,
  type PosPlanFeature,
  type PosPlanUpdate,
} from "./plans";

type Props = {
  plans: AdminPosPlan[];
  shared: PosPlanFeature[];
  saving: boolean;
  onClose: () => void;
  onSave: (updates: PosPlanUpdate[]) => void;
};

/**
 * Editar un plan de Kadesh POS. El tamaño, la frecuencia y la moneda no se cambian: el tamaño
 * movería los límites de quien ya lo tiene y las otras dos son del precio de Stripe. Un cobro
 * nuevo (monto, ID del precio o volver a mostrar el plan) solo se guarda si coincide con Stripe,
 * porque el negocio vería un precio y se le cobraría otro.
 */
export default function AdminPosPlanEditor({ plan, ...props }: Props & { plan: AdminPosPlan | null }) {
  return plan ? <PlanForm key={plan.id} plan={plan} {...props} /> : null;
}

function toAmount(value: string): number | null {
  const amount = Number(value);
  return value.trim() && Number.isFinite(amount) ? amount : null;
}

function PlanForm({ plan, plans, shared, saving, onClose, onSave }: Props & { plan: AdminPosPlan }) {
  const own = ownFeatures(plan, shared);
  const [name, setName] = useState(plan.name ?? "");
  const [cost, setCost] = useState(plan.cost == null ? "" : String(plan.cost));
  const [costOld, setCostOld] = useState(plan.costOld == null ? "" : String(plan.costOld));
  const [priceId, setPriceId] = useState(plan.stripePriceId ?? "");
  const [active, setActive] = useState(Boolean(plan.active));
  const [bestSeller, setBestSeller] = useState(Boolean(plan.bestSeller));
  const [features, setFeatures] = useState(own);
  const [checkIntent, setCheckIntent] = useState<"check" | "save" | null>(null);

  const { data: usage } = useQuery<{ saasCompanyAppsCount: number }>(ADMIN_POS_PLAN_USAGE_QUERY, {
    variables: { planId: plan.id },
    fetchPolicy: "cache-and-network",
  });
  const [runCheck, { data: checkData, loading: checking, error: checkError }] = useLazyQuery<StripePlanCheckResponse>(
    STRIPE_PLAN_CHECK_QUERY,
    { fetchPolicy: "network-only" },
  );
  const check = checkData?.stripePlanCheck ?? null;

  const amount = toAmount(cost);
  const oldAmount = toAmount(costOld);
  const priceChanged = amount !== plan.cost || priceId.trim() !== (plan.stripePriceId ?? "");
  const needsCheck = priceChanged || (active && !plan.active);
  const tierLabel = POS_TIER_LABELS[planTier(plan)] ?? planTier(plan);
  const siblings = plans.filter((other) => other.id !== plan.id && planTier(other) === planTier(plan));
  const customers = usage?.saasCompanyAppsCount;

  const error = !name.trim()
    ? "Ponle un nombre al plan."
    : amount == null || amount <= 0
      ? "El monto tiene que ser mayor a 0."
      : costOld.trim() && (oldAmount == null || oldAmount <= amount)
        ? "El precio tachado tiene que ser mayor que el monto."
        : needsCheck && !priceId.trim()
          ? "Pega el ID del precio de Stripe."
          : null;

  const runStripeCheck = () =>
    void runCheck({
      variables: {
        input: {
          planId: plan.id,
          stripePriceId: priceId.trim(),
          cost: amount,
          currency: plan.currency,
          frequency: plan.frequency,
        },
      },
    });

  const openCheck = (intent: "check" | "save") => {
    setCheckIntent(intent);
    runStripeCheck();
  };

  const persist = () => {
    const nextOwn = cleanFeatures(features);
    const featuresChanged = !sameFeatures(nextOwn, own);
    const planFeatures = [...nextOwn, ...shared];
    onSave([
      {
        where: { id: plan.id },
        data: {
          name: name.trim(),
          cost: amount,
          costOld: oldAmount,
          active,
          bestSeller,
          stripePriceId: priceId.trim() || null,
          ...(needsCheck && check?.productId ? { stripeProductId: check.productId } : {}),
          ...(featuresChanged ? { planFeatures } : {}),
        },
      },
      ...(featuresChanged ? siblings.map((other) => ({ where: { id: other.id }, data: { planFeatures } })) : []),
    ]);
  };

  return (
    <>
      <AdminStripeCheckDialog
        isOpen={checkIntent !== null}
        planName={name || "este plan"}
        loading={checking}
        result={check}
        error={checkError ? adminErrorText(checkError, "No se pudo revisar el plan en Stripe. Intenta de nuevo.") : null}
        saving={saving}
        onRetry={runStripeCheck}
        onClose={() => !saving && setCheckIntent(null)}
        onConfirm={checkIntent === "save" && !checking && check?.allMatch ? persist : undefined}
      />
      <AdminModal
        open
        onClose={() => !saving && checkIntent === null && onClose()}
        ariaLabel={`Editar ${plan.name ?? "plan"}`}
        title={
          <span className="flex items-center gap-3">
            <ToneIcon icon={CheckListIcon} tone="amber" />
            <span className="font-k-display">{plan.name ?? "Plan sin nombre"}</span>
          </span>
        }
        subtitle={<span className="font-k-mono text-[0.72rem]">{[
          `Tamaño ${tierLabel}`,
          `${formatMoney(plan.cost, plan.currency)} ${formatPlanFrequency(plan.frequency)}`,
          customers != null ? `Negocios con este plan: ${customers.toLocaleString("es-MX")}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}</span>}
        size="lg"
        footer={
          <>
            {error ? (
              <p role="alert" className="mr-auto text-sm font-medium text-tint-red-fg">
                {error}
              </p>
            ) : null}
            <AdminButton variant="outline" disabled={saving} onClick={onClose}>
              Cancelar
            </AdminButton>
            <AdminButton
              variant="dark"
              disabled={saving || Boolean(error)}
              onClick={() => (needsCheck ? openCheck("save") : persist())}
            >
              {saving ? "Guardando..." : needsCheck ? "Verificar y guardar" : "Guardar plan"}
            </AdminButton>
          </>
        }
      >
        <div className="flex flex-col gap-7">
          <FormSection icon={ViewIcon} tone="green" title="Nombre y visibilidad">
            <Field id="pos-plan-name" label="Nombre" value={name} onChange={setName} disabled={saving} />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Toggle
                label="Visible para contratar"
                hint="Apagarlo lo quita de precios y del panel. Quien ya lo tiene lo conserva."
                checked={active}
                onChange={setActive}
                disabled={saving}
              />
              <Toggle
                label="Marcar como «El más elegido»"
                hint="Lo destaca en la página de precios y en el panel."
                checked={bestSeller}
                onChange={setBestSeller}
                disabled={saving}
              />
            </div>
          </FormSection>

          <FormSection
            icon={Money03Icon}
            tone="green"
            title="Precio"
            description="Los precios de Stripe no se editan: para cambiar el monto, crea uno nuevo en el mismo producto y pega su ID. Quien ya contrató sigue pagando el suyo."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="pos-plan-cost" label={`Monto (${(plan.currency ?? "mxn").toUpperCase()})`} value={cost} onChange={setCost} disabled={saving} numeric />
              <Field
                id="pos-plan-cost-old"
                label="Precio tachado (opcional)"
                value={costOld}
                onChange={setCostOld}
                disabled={saving}
                numeric
              />
            </div>
            <Field
              id="pos-plan-price-id"
              label="ID del precio en Stripe"
              value={priceId}
              onChange={setPriceId}
              disabled={saving}
              placeholder="price_..."
              mono
            />
            <AdminButton
              variant="outline"
              size="sm"
              className="self-start"
              disabled={saving || !priceId.trim()}
              onClick={() => openCheck("check")}
            >
              Verificar con Stripe
            </AdminButton>
          </FormSection>

          <FormSection
            icon={CheckListIcon}
            tone="amber"
            title="Qué lo distingue"
            description={`Es el texto que se lee en precios. Los límites reales de sucursales, cajas, personal y créditos son fijos del tamaño ${tierLabel} y no cambian aquí.${
              siblings.length ? ` Se guarda también en: ${siblings.map((other) => other.name).join(", ")}.` : ""
            }`}
          >
            <PosFeatureListEditor items={features} onChange={setFeatures} disabled={saving} />
          </FormSection>
        </div>
      </AdminModal>
    </>
  );
}

/** Editor block: mono title with a 22 px tinted tile (same as the Planes editor), optional help line. */
function FormSection({
  icon,
  tone,
  title,
  description,
  children,
}: {
  icon: IconSvgElement;
  tone: AppTone;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h4 className={cn(LABEL_CLASS, "flex items-center gap-2")}>
        <ToneIcon icon={icon} tone={tone} size="card" />
        {title}
      </h4>
      {description ? <p className="mt-1.5 text-xs leading-relaxed text-dash-muted">{description}</p> : null}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  disabled,
  placeholder,
  numeric = false,
  mono = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  placeholder?: string;
  numeric?: boolean;
  /** Stripe ids read in mono. */
  mono?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className={adminLabelClass}>
        {label}
      </label>
      <input
        id={id}
        type={numeric ? "number" : "text"}
        {...(numeric ? { min: 0, step: "0.01", inputMode: "decimal" as const } : {})}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={cn(adminInputClass, mono && "font-k-mono text-sm", numeric && "font-k-display tabular-nums")}
      />
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
}) {
  return (
    <label className={cn(optionClass(checked), "flex min-h-11 items-start gap-3 rounded-[14px] px-3.5 py-3")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 size-4 accent-dash-ink"
      />
      <span>
        <span className="block text-sm font-semibold text-dash-ink">{label}</span>
        <span className="mt-0.5 block text-xs text-dash-muted">{hint}</span>
      </span>
    </label>
  );
}
