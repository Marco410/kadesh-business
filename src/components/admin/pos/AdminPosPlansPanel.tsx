"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, CheckListIcon, PackageIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "../errors";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatusBadge,
  formatMoney,
  formatPlanFrequency,
  surfaceClass,
} from "../ui";
import { LABEL_CLASS, MONO_META_CLASS, NAME_CLASS, hintClass, posPill } from "./posStyles";
import AdminPosPlanEditor from "./AdminPosPlanEditor";
import AdminPosSharedFeaturesModal from "./AdminPosSharedFeaturesModal";
import {
  ADMIN_POS_PLANS_QUERY,
  ADMIN_UPDATE_POS_PLANS_MUTATION,
  POS_TIER_LABELS,
  POS_VISIBLE_FEATURES,
  ownFeatures,
  planFeatures,
  planTier,
  sharedFeatures,
  type AdminPosPlan,
  type PosPlanFeature,
  type PosPlanUpdate,
} from "./plans";

const PERIODS = [
  { value: "monthly", title: "Mensuales" },
  { value: "annual", title: "Anuales" },
];

/** Kadesh POS → Planes: precio, visibilidad y lo que se lee de cada plan. */
export default function AdminPosPlansPanel() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingShared, setEditingShared] = useState(false);
  const { data, error, refetch } = useQuery<{ saasPlans: AdminPosPlan[] }>(ADMIN_POS_PLANS_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const [updatePlans, { loading: saving }] = useMutation(ADMIN_UPDATE_POS_PLANS_MUTATION);

  const close = () => {
    setEditingId(null);
    setEditingShared(false);
  };

  const save = async (updates: PosPlanUpdate[]) => {
    try {
      await updatePlans({ variables: { data: updates } });
      sileo.success({
        title: updates.length > 1 ? "Planes actualizados" : "Plan actualizado",
        description: "La página de precios puede tardar 10 minutos en mostrarlo.",
      });
      close();
    } catch (err) {
      sileo.error({ title: "No se pudo guardar", description: adminErrorText(err, "Intenta de nuevo.") });
      // El lote no es una transacción: pudo guardarse una parte.
      if (updates.length > 1) void refetch();
    }
  };

  if (error && !data) return <AdminErrorState message="No se pudieron cargar los planes de Kadesh POS." />;
  if (!data) return <AdminLoadingRows rows={4} />;
  const plans = data.saasPlans;
  if (plans.length === 0) {
    return (
      <AdminEmptyState
        icon={PackageIcon}
        title="Aún no hay planes de Kadesh POS"
        description="Se crean desde el backend, junto con su precio en Stripe. Después se editan aquí."
      />
    );
  }

  const shared = sharedFeatures(plans);
  const groups = [
    ...PERIODS.map((period) => ({ ...period, plans: plans.filter((plan) => plan.frequency === period.value) })),
    { value: "other", title: "Otros", plans: plans.filter((plan) => !PERIODS.some((p) => p.value === plan.frequency)) },
  ].filter((group) => group.plans.length);
  const longest = Math.max(...plans.filter((plan) => plan.active).map((plan) => planFeatures(plan).length), 0);

  return (
    <div className="flex flex-col gap-6">
      <AdminPosPlanEditor
        plan={plans.find((plan) => plan.id === editingId) ?? null}
        plans={plans}
        shared={shared}
        saving={saving}
        onClose={close}
        onSave={(updates) => void save(updates)}
      />
      <AdminPosSharedFeaturesModal
        open={editingShared}
        plans={plans}
        shared={shared}
        saving={saving}
        onClose={close}
        onSave={(updates) => void save(updates)}
      />

      {groups.map((group) => (
        <section key={group.value}>
          <h3 className={cn(LABEL_CLASS, "mb-3 flex items-center gap-2")}>
            {group.title}
            <span className="tabular-nums text-dash-faint">{group.plans.length}</span>
          </h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {group.plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} shared={shared} onEdit={() => setEditingId(plan.id)} />
            ))}
          </div>
        </section>
      ))}

      {shared.length ? (
        <AdminSectionCard
          title="Lo que incluyen todos"
          description="Se muestra una sola vez, debajo de los planes."
          icon={CheckListIcon}
          tone="amber"
          action={
            <AdminButton variant="outline" size="sm" onClick={() => setEditingShared(true)}>
              Editar lista
            </AdminButton>
          }
        >
          {longest > POS_VISIBLE_FEATURES ? (
            <p className={cn(hintClass("warning"), "mb-4")}>
              <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                Cada plan muestra sus primeros {POS_VISIBLE_FEATURES} renglones, sumando los propios y estos. El más largo
                tiene {longest}, así que los últimos de esta lista no se ven.
              </span>
            </p>
          ) : null}
          <ul className="grid gap-x-8 gap-y-2 text-sm text-dash-soft sm:grid-cols-2">
            {shared.map((item) => (
              <FeatureItem key={item.key} name={item.name} />
            ))}
          </ul>
        </AdminSectionCard>
      ) : null}
    </div>
  );
}

function FeatureItem({ name }: { name: string }) {
  return (
    <li className="flex items-start gap-2">
      <HugeiconsIcon icon={Tick02Icon} size={16} className="mt-0.5 shrink-0 text-dash-ink" aria-hidden />
      <span className="min-w-0">{name}</span>
    </li>
  );
}

function PlanCard({ plan, shared, onEdit }: { plan: AdminPosPlan; shared: PosPlanFeature[]; onEdit: () => void }) {
  const own = ownFeatures(plan, shared);
  return (
    <article className={cn(surfaceClass, "flex min-w-0 flex-col gap-4 p-5")}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className={cn(NAME_CLASS, "text-lg tracking-[-0.02em]")}>{plan.name ?? "Plan sin nombre"}</h4>
          {plan.bestSeller ? <AdminStatusBadge label="El más elegido" className={posPill("orange")} /> : null}
          <AdminStatusBadge label={plan.active ? "Visible" : "Apagado"} className={posPill(plan.active ? "green" : "gray")} />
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
          <p className="mt-1 font-k-mono text-xs text-dash-faint line-through">{formatMoney(plan.costOld, plan.currency)}</p>
        ) : null}
      </div>
      {own.length ? (
        <ul className="flex flex-col gap-1.5 border-t border-dash-line pt-4 text-sm text-dash-soft">
          {own.map((item) => (
            <FeatureItem key={item.key} name={item.name} />
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-dash-line pt-4">
        <div className="flex min-w-0 flex-col gap-1.5 text-xs text-dash-muted">
          <span className={MONO_META_CLASS}>Tamaño {POS_TIER_LABELS[planTier(plan)] ?? planTier(plan)}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {plan.stripePriceId ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-dash-soft">
                <span className={cn("size-2 rounded-full", TONE_FILL_CLASS.green)} aria-hidden />
                Ligado a Stripe
              </span>
            ) : (
              <AdminStatusBadge label="Sin precio de Stripe" className={posPill("amber")} />
            )}
            {plan.updatedAt ? (
              <span className={MONO_META_CLASS}>Editado {formatDateShort(plan.updatedAt, false)}</span>
            ) : null}
          </span>
        </div>
        <AdminButton variant="outline" size="sm" onClick={onEdit}>
          Editar plan
        </AdminButton>
      </div>
    </article>
  );
}
