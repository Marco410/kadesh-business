"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import {
  ADMIN_PLANS_QUERY,
  UPDATE_ADMIN_PLAN_MUTATION,
  type AdminPlansResponse,
} from "./queries";
import { PLAN_FILTERS, PLANS_VISTAS, type PlansVista } from "./constants";
import type { AdminPlanRow } from "./types";
import { countIncluded, mergePlanFeatures } from "./planFeatures";
import { tonePill } from "./clients/clientsStyles";
import AdminPlanEditor, { type AdminPlanSavePayload } from "./AdminPlanEditor";
import AdminPlanModulesPanel from "./AdminPlanModulesPanel";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSegmented,
  AdminStatusBadge,
  formatCredits,
  formatMoney,
  formatPlanFrequency,
  surfaceClass,
} from "./ui";
import { adminErrorText } from "./errors";

type PlanFilter = (typeof PLAN_FILTERS)[number]["value"];

export default function AdminPlansPanel({
  vista = PLANS_VISTAS.CATALOG,
  onVistaChange,
}: {
  vista?: PlansVista;
  onVistaChange?: (vista: PlansVista) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <AdminSegmented
        ariaLabel="Vista de planes"
        items={[
          { id: PLANS_VISTAS.CATALOG, label: "Catálogo" },
          { id: PLANS_VISTAS.MODULES, label: "Módulos" },
        ]}
        value={vista}
        onChange={(next) => onVistaChange?.(next)}
      />
      {vista === PLANS_VISTAS.MODULES ? (
        <AdminPlanModulesPanel />
      ) : (
        <AdminPlansCatalog />
      )}
    </div>
  );
}

function AdminPlansCatalog() {
  const [filter, setFilter] = useState<PlanFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Negocios plans only: Kadesh POS plans have their own view (pos/AdminPosPlansPanel).
  const where = useMemo(() => {
    const app = { app: { equals: "negocios" } };
    if (filter === "active") return { ...app, active: { equals: true } };
    if (filter === "inactive") return { ...app, active: { equals: false } };
    return app;
  }, [filter]);

  const { data, loading, error } = useQuery<AdminPlansResponse>(
    ADMIN_PLANS_QUERY,
    { variables: { where }, fetchPolicy: "network-only" },
  );

  const [updatePlan] = useMutation(UPDATE_ADMIN_PLAN_MUTATION, {
    refetchQueries: [{ query: ADMIN_PLANS_QUERY, variables: { where } }],
  });

  const plans = data?.saasPlans ?? [];
  const selected = plans.find((p) => p.id === selectedId) ?? null;

  async function handleSave({ planId, data: payload }: AdminPlanSavePayload) {
    setSaving(true);
    try {
      await updatePlan({ variables: { where: { id: planId }, data: payload } });
      sileo.success({ title: "Plan actualizado" });
      setSelectedId(null);
    } catch (err) {
      sileo.error({
        title: "No se pudo guardar el plan",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <AdminPlanEditor
        isOpen={Boolean(selectedId)}
        plan={selected}
        saving={saving}
        onClose={() => {
          if (!saving) setSelectedId(null);
        }}
        onSave={handleSave}
      />

      <div className="flex flex-col gap-2">
        <p className="text-sm text-dash-muted">
          Precio, créditos e inclusión de módulos por plan. El texto de cada
          módulo (nombre y descripción) se edita en la vista Módulos.
        </p>
        <AdminFilterChips
          label="Planes"
          options={PLAN_FILTERS.map((option) => ({
            ...option,
            dot:
              option.value === "active"
                ? TONE_FILL_CLASS.green
                : option.value === "inactive"
                  ? TONE_FILL_CLASS.gray
                  : undefined,
          }))}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudieron cargar los planes." />
      ) : loading && plans.length === 0 ? (
        <AdminLoadingRows rows={4} />
      ) : plans.length === 0 ? (
        <AdminEmptyState
          title="No hay planes con ese filtro"
          description="Cambia el filtro para ver el resto del catálogo."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onEdit={() => setSelectedId(plan.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Fact cell of a plan card: mono label, value in Inter Tight (hairline grid, not gray boxes). */
function PlanFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 bg-dash-surface px-3 py-2.5 sm:px-4">
      <dt className={META_CLASS}>{label}</dt>
      <dd className="mt-1 truncate font-k-display text-lg font-bold tracking-[-0.02em] tabular-nums text-dash-ink">
        {value}
      </dd>
    </div>
  );
}

function PlanCard({
  plan,
  onEdit,
}: {
  plan: AdminPlanRow;
  onEdit: () => void;
}) {
  const features = countIncluded(plan.planFeatures);
  const modules = mergePlanFeatures(plan.planFeatures);
  const hasStripe = Boolean(plan.stripePriceId);

  return (
    <article className={cn(surfaceClass, "flex min-w-0 flex-col gap-4 p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
              {plan.name ?? "Plan sin nombre"}
            </h3>
            {plan.bestSeller ? (
              <AdminStatusBadge label="Más vendido" className={tonePill("orange")} />
            ) : null}
            <AdminStatusBadge
              label={plan.active ? "Visible" : "Apagado"}
              className={tonePill(plan.active ? "green" : "gray")}
            />
          </div>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-k-display text-[2rem] font-bold leading-none tracking-[-0.04em] tabular-nums text-dash-ink">
              {formatMoney(plan.cost, plan.currency)}
            </span>
            <span className="font-k-mono text-[0.72rem] font-medium uppercase tracking-[0.06em] text-dash-muted">
              {(plan.currency ?? "mxn").toUpperCase()} · {formatPlanFrequency(plan.frequency)}
            </span>
          </p>
          {plan.costOld ? (
            <p className="mt-1 font-k-mono text-xs text-dash-faint line-through">
              {formatMoney(plan.costOld, plan.currency)}
            </p>
          ) : null}
        </div>
        <AdminButton variant="outline" size="sm" onClick={onEdit} className="shrink-0">
          Editar plan
        </AdminButton>
      </div>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line">
        <PlanFact label="Créditos" value={formatCredits(plan.leadLimit)} />
        <PlanFact label="Módulos" value={`${features.included}/${features.total}`} />
        <PlanFact label="Empresas" value={String(plan.subscriptionsCount ?? 0)} />
      </dl>

      {/* One cell per module, in the catalog order: ink = included, violet = included in beta. */}
      <ul
        aria-label={`${features.included} de ${features.total} módulos incluidos`}
        className="flex flex-wrap gap-1"
      >
        {modules.map((module) => (
          <li
            key={module.key}
            title={`${module.name}${module.included ? (module.beta ? " · incluido (beta)" : " · incluido") : " · no incluido"}`}
            className={cn(
              "h-2.5 w-4 rounded-[3px]",
              module.included
                ? module.beta
                  ? TONE_FILL_CLASS.violet
                  : "bg-dash-ink"
                : "bg-dash-surface-3",
            )}
          />
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-dash-muted">
        {hasStripe ? (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className={cn("size-2 rounded-full", TONE_FILL_CLASS.green)} aria-hidden />
            Ligado a Stripe
          </span>
        ) : (
          <AdminStatusBadge label="Sin precio de Stripe" className={tonePill("amber")} />
        )}
        {plan.updatedAt ? (
          <span className="font-k-mono text-[0.72rem]">Editado {formatDateShort(plan.updatedAt, false)}</span>
        ) : null}
      </div>
    </article>
  );
}
