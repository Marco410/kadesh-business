"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, PackageIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  ADMIN_PLANS_QUERY,
  UPDATE_PLAN_FEATURE_CATALOG_MUTATION,
  type AdminPlansResponse,
  type UpdatePlanFeatureCatalogResponse,
} from "./queries";
import type { AdminPlanRow } from "./types";
import {
  deriveSharedFeatureCatalog,
  planNamesIncludingFeature,
  readPlanFeatures,
  type PlanFeatureEntry,
} from "./planFeatures";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminSearchInput,
  AdminStatusBadge,
  adminButtonClass,
  adminInputClass,
  adminLabelClass,
  adminTextareaClass,
  surfaceClass,
} from "./ui";
import { tonePill } from "./clients/clientsStyles";
import { FIELD_ERROR_CLASS } from "./contentStyles";
import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { adminErrorText } from "./errors";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analytics/analyticsStyles";

/**
 * Nombre y descripción globales: lista + editor (no una tarjeta por módulo).
 * Al guardar se sincroniza en todos los planes y suscripciones.
 */
/** The module catalog is Negocios'; Kadesh POS plans are edited in Keystone. */
const NEGOCIOS_PLANS = { app: { equals: "negocios" } };

export default function AdminPlanModulesPanel() {
  const { data, loading, error } = useQuery<AdminPlansResponse>(
    ADMIN_PLANS_QUERY,
    { variables: { where: NEGOCIOS_PLANS }, fetchPolicy: "network-only" },
  );
  const [formEpoch, setFormEpoch] = useState(0);

  if (error) {
    return <AdminErrorState message="No se pudieron cargar los módulos." />;
  }

  if (loading && !data) {
    return <AdminLoadingRows rows={6} />;
  }

  const plans = data?.saasPlans ?? [];
  const catalog = deriveSharedFeatureCatalog(plans);
  if (catalog.length === 0) {
    return (
      <AdminEmptyState
        title="No hay módulos en el catálogo"
        description="Cuando haya planes con features, aparecerán aquí."
      />
    );
  }

  return (
    <AdminPlanModulesForm
      key={`${formEpoch}-${catalog.map((f) => f.key).join(",")}`}
      initial={catalog}
      plans={plans}
      onSaved={() => setFormEpoch((n) => n + 1)}
    />
  );
}

function AdminPlanModulesForm({
  initial,
  plans,
  onSaved,
}: {
  initial: PlanFeatureEntry[];
  plans: AdminPlanRow[];
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState(() => initial.map((f) => ({ ...f })));
  const [selectedKey, setSelectedKey] = useState(initial[0]?.key ?? "");
  const [search, setSearch] = useState("");
  const [mobileEditing, setMobileEditing] = useState(false);

  const [updateCatalog, { loading: saving }] =
    useMutation<UpdatePlanFeatureCatalogResponse>(
      UPDATE_PLAN_FEATURE_CATALOG_MUTATION,
      {
        refetchQueries: [
          { query: ADMIN_PLANS_QUERY, variables: { where: NEGOCIOS_PLANS } },
        ],
      },
    );

  const initialByKey = useMemo(() => {
    const map = new Map(initial.map((f) => [f.key, f]));
    return map;
  }, [initial]);

  const dirtyKeys = useMemo(() => {
    const dirty = new Set<string>();
    for (const f of draft) {
      const orig = initialByKey.get(f.key);
      if (!orig) continue;
      if (
        f.name.trim() !== orig.name.trim() ||
        f.description.trim() !== orig.description.trim()
      ) {
        dirty.add(f.key);
      }
    }
    return dirty;
  }, [draft, initialByKey]);

  const isDirty = dirtyKeys.size > 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return draft;
    return draft.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q),
    );
  }, [draft, search]);

  const selected =
    draft.find((f) => f.key === selectedKey) ?? filtered[0] ?? draft[0] ?? null;

  const includedIn = selected
    ? planNamesIncludingFeature(plans, selected.key)
    : [];

  function patch(
    key: string,
    next: Partial<Pick<PlanFeatureEntry, "name" | "description">>,
  ) {
    setDraft((prev) =>
      prev.map((f) => (f.key === key ? { ...f, ...next } : f)),
    );
  }

  function selectModule(key: string) {
    setSelectedKey(key);
    setMobileEditing(true);
  }

  function discard() {
    setDraft(initial.map((f) => ({ ...f })));
  }

  const selectedEmptyName = Boolean(selected && selected.name.trim() === "");
  const anyEmptyName = draft.some((f) => f.name.trim() === "");

  async function handleSave() {
    if (anyEmptyName) {
      sileo.error({ title: "Cada módulo necesita un nombre" });
      return;
    }
    try {
      const result = await updateCatalog({
        variables: {
          input: {
            features: draft.map((f) => ({
              key: f.key,
              name: f.name.trim(),
              description: f.description.trim(),
            })),
          },
        },
      });
      const payload = result.data?.updatePlanFeatureCatalog;
      if (!payload?.success) {
        sileo.error({
          title: "No se pudieron guardar los módulos",
          description: payload?.message ?? "Intenta de nuevo.",
        });
        return;
      }
      sileo.success({ title: payload.message || "Módulos actualizados" });
      onSaved();
    } catch (err) {
      sileo.error({
        title: "No se pudieron guardar los módulos",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-dash-muted">
        Texto único para precios y todos los planes. Elige un módulo, edítalo y
        guarda cuando termines.
      </p>

      <div
        className={cn(
          surfaceClass,
          "overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(240px,320px)_1fr] lg:min-h-[520px]",
        )}
      >
        {/* Lista */}
        <div
          className={cn(
            "flex flex-col border-dash-line lg:border-r",
            mobileEditing ? "hidden lg:flex" : "flex",
          )}
        >
          <div className="p-3 border-b border-dash-line">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Buscar módulo"
            />
            <p className="mt-2 font-k-mono text-[0.72rem] text-dash-muted">
              {filtered.length} de {draft.length}
              {dirtyKeys.size > 0
                ? ` · ${dirtyKeys.size} sin guardar`
                : ""}
            </p>
          </div>
          <ul
            className="flex-1 overflow-y-auto max-h-[50vh] lg:max-h-none divide-y divide-dash-line"
            role="listbox"
            aria-label="Módulos"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-8 text-sm text-center text-dash-muted">
                Ningún módulo coincide con la búsqueda.
              </li>
            ) : (
              filtered.map((f) => {
                const active = f.key === selected?.key;
                const dirty = dirtyKeys.has(f.key);
                return (
                  <li key={f.key}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => selectModule(f.key)}
                      className={cn(
                        "w-full cursor-pointer px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]",
                        active
                          ? "bg-dash-surface-2 shadow-[inset_3px_0_0_var(--dash-ink)]"
                          : "hover:bg-dash-hover",
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="min-w-0">
                          <span
                            className="block truncate font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink"
                          >
                            {f.name || "Sin nombre"}
                          </span>
                          <span className="block text-xs text-dash-muted mt-0.5 line-clamp-2">
                            {f.description || "Sin descripción"}
                          </span>
                        </span>
                        {dirty ? (
                          <span
                            className={cn("mt-1.5 size-2 shrink-0 rounded-full", TONE_FILL_CLASS.amber)}
                            title="Cambios sin guardar"
                            aria-label="Cambios sin guardar"
                          />
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Editor */}
        <div
          className={cn(
            "flex flex-col min-h-[320px]",
            mobileEditing ? "flex" : "hidden lg:flex",
          )}
        >
          {selected ? (
            <>
              <div className="px-4 sm:px-5 py-4 border-b border-dash-line flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setMobileEditing(false)}
                  className={adminButtonClass({ variant: "outline", size: "icon", className: "shrink-0 lg:hidden" })}
                  aria-label="Volver a la lista"
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
                    {selected.name || "Sin nombre"}
                  </h2>
                  {includedIn.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className={cn(META_CLASS, "mr-0.5 self-center")}>
                        Incluido en
                      </span>
                      {includedIn.map((name) => (
                        <AdminStatusBadge
                          key={name}
                          label={name}
                          className={tonePill("gray")}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-dash-muted">
                      Ningún plan lo tiene incluido todavía
                    </p>
                  )}
                </div>
                {dirtyKeys.has(selected.key) ? (
                  <AdminStatusBadge
                    label="Editado"
                    className={tonePill("amber")}
                  />
                ) : null}
              </div>

              <div className="flex-1 px-4 sm:px-5 py-5 flex flex-col gap-4">
                <label className="block">
                  <span className={adminLabelClass}>Nombre</span>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) =>
                      patch(selected.key, { name: e.target.value })
                    }
                    disabled={saving}
                    className={adminInputClass}
                    autoFocus
                  />
                  {selectedEmptyName ? (
                    <p className={FIELD_ERROR_CLASS}>
                      El nombre no puede quedar vacío.
                    </p>
                  ) : null}
                </label>
                <label className="block flex-1">
                  <span className={adminLabelClass}>Descripción</span>
                  <textarea
                    value={selected.description}
                    onChange={(e) =>
                      patch(selected.key, { description: e.target.value })
                    }
                    disabled={saving}
                    rows={5}
                    className={cn(adminTextareaClass, "min-h-[8rem] resize-y")}
                  />
                  <p className="mt-1.5 text-xs text-dash-faint">
                    Este texto se ve igual en Free, Starter, Pro y Agencia.
                  </p>
                </label>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-dash-muted">
              Elige un módulo de la lista.
            </div>
          )}
        </div>
      </div>

      <PlanModuleMatrix modules={draft} plans={plans} />

      {/* Barra de acciones siempre visible */}
      <div
        className={cn(
          surfaceClass,
          "sticky bottom-3 z-10 flex flex-col gap-3 px-4 py-3 shadow-dash-lift sm:flex-row sm:items-center sm:justify-between",
          isDirty && "border-dash-ink",
        )}
      >
        <p className="flex items-center gap-2 text-sm text-dash-muted">
          {isDirty ? (
            <span className={cn("size-2 shrink-0 rounded-full", TONE_FILL_CLASS.amber)} aria-hidden />
          ) : null}
          {isDirty
            ? `${dirtyKeys.size} módulo${dirtyKeys.size === 1 ? "" : "s"} con cambios. Se aplican a todos los planes.`
            : "Sin cambios pendientes."}
        </p>
        <div className="flex flex-col-reverse sm:flex-row gap-2">
          <AdminButton variant="outline" onClick={discard} disabled={saving || !isDirty}>
            Descartar
          </AdminButton>
          {/* Ink, not orange: the top bar «Nuevo» is the screen's one orange action. */}
          <AdminButton
            variant="dark"
            disabled={saving || !isDirty || anyEmptyName}
            onClick={() => void handleSave()}
          >
            {saving ? "Guardando..." : "Guardar en todos los planes"}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

/**
 * Read-only matrix: which plan includes each module (same data as «Incluido en»). Plans with the
 * same name (monthly and annual) share a column, like `planNamesIncludingFeature`. Ink check =
 * included, violet «Beta» = included in beta, faint dash = not included.
 */
function PlanModuleMatrix({
  modules,
  plans,
}: {
  modules: PlanFeatureEntry[];
  plans: AdminPlanRow[];
}) {
  const columns = useMemo(() => {
    const byName = new Map<string, { name: string; active: boolean; features: Map<string, PlanFeatureEntry> }>();
    for (const plan of plans) {
      const name = (plan.name ?? "").trim() || "Sin nombre";
      const column = byName.get(name) ?? { name, active: false, features: new Map() };
      column.active = column.active || Boolean(plan.active);
      for (const feature of readPlanFeatures(plan.planFeatures)) {
        if (feature.included && !column.features.get(feature.key)?.included) {
          column.features.set(feature.key, feature);
        }
      }
      byName.set(name, column);
    }
    return [...byName.values()];
  }, [plans]);

  if (columns.length === 0) return null;

  return (
    <section className={cn(surfaceClass, "min-w-0 p-4 sm:p-5")} aria-label="Módulos por plan">
      <h3 className={cn(META_CLASS, "mb-3 flex items-center gap-2")}>
        <ToneIcon icon={PackageIcon} tone="amber" size="card" />
        Módulos por plan
      </h3>
      <div className={TABLE_WRAP_CLASS}>
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr>
              <th className={cn(TH_CLASS, "sticky left-0 z-[1]")}>Módulo</th>
              {columns.map((column) => (
                <th key={column.name} className={cn(TH_CLASS, "text-center")}>
                  <span className={column.active ? undefined : "text-dash-faint"}>{column.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {modules.map((module) => (
              <tr key={module.key} className={ROW_CLASS}>
                <td className={cn(TD_CLASS, "sticky left-0 z-[1] bg-dash-surface font-medium text-dash-ink")}>
                  {module.name || "Sin nombre"}
                </td>
                {columns.map((column) => {
                  const hit = column.features.get(module.key);
                  return (
                    <td key={column.name} className={cn(TD_CLASS, "text-center")}>
                      {hit ? (
                        hit.beta ? (
                          <span className={cn(tonePill("violet"), "rounded-full px-2 py-0.5 text-[11px] font-semibold")}>
                            Beta
                          </span>
                        ) : (
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            size={18}
                            strokeWidth={2.2}
                            className="mx-auto text-dash-ink"
                            aria-label="Incluido"
                          />
                        )
                      ) : (
                        <span className="text-dash-faint" aria-label="No incluido">
                          —
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
