"use client";

import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { SUBSCRIPTION_STATUS_OPTIONS } from "kadesh/constants/constans";
import { DashAvatar, TONE_FILL_CLASS } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { useUser } from "kadesh/utils/UserContext";
import {
  ADMIN_PAGE_SIZE,
  COMPANY_OWNER_FILTERS,
  COMPANY_SORT_OPTIONS,
  COMPANY_STATUS_FILTERS,
  parseCompanyOwnerFilter,
  parseCompanySort,
  parseCompanyStatusFilter,
} from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useUrlSearch } from "../hooks/useUrlSearch";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminProgressBar,
  AdminSearchInput,
  AdminStatusBadge,
  formatCredits,
  formatPersonName,
  surfaceClass,
} from "../ui";
import {
  CLICK_ROW_CLASS,
  TD_BASE_CLASS,
  TH_CLASS,
} from "../analytics/analyticsStyles";
import {
  MONO_META_CLASS,
  NAME_BUTTON_CLASS,
  NEUTRAL_PILL_CLASS,
  PHONE_CARD_CLASS,
  subscriptionStatusTone,
  tonePill,
} from "./clientsStyles";
import {
  ADMIN_COMPANIES_LIST_QUERY,
  type AdminCompaniesListResponse,
  type AdminCompanyListItem,
} from "./clients-queries";
import { lastAccessAt } from "./company/format";
import { HealthBadge, HealthSignals } from "../analytics/HealthBadge";
import { adminErrorText } from "../errors";

/** Stripe statuses that have no filter option, so they never showed in Spanish. */
const EXTRA_STATUS_LABELS: Record<string, string> = {
  incomplete: "Pago incompleto",
  incomplete_expired: "Pago expirado",
  paused: "Pausada",
};

export function subscriptionStatusLabel(status: string | null | undefined) {
  if (!status) return "Sin plan";
  return SUBSCRIPTION_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? EXTRA_STATUS_LABELS[status] ?? status;
}

export function SubscriptionStatusBadge({ status }: { status: string | null | undefined }) {
  return (
    <AdminStatusBadge
      label={subscriptionStatusLabel(status)}
      className={tonePill(subscriptionStatusTone(status))}
    />
  );
}

/** "Cuenta de Marco" si tiene dueño de cuenta en Kadesh. */
function managerHint(company: AdminCompanyListItem) {
  const manager = company.accountManager;
  return manager ? `Cuenta de ${formatPersonName(manager.name, manager.lastName)}` : null;
}

/** Último login o último latido del panel, lo más reciente. */
function formatLastAccess(company: AdminCompanyListItem, empty: string, prefix = "") {
  const at = lastAccessAt(company.lastLoginAt, company.lastSeenAt);
  return at ? `${prefix}${formatDate(at)}` : empty;
}

function periodHint(company: AdminCompanyListItem) {
  if (company.trialEndsAt) return `Prueba hasta ${formatDateShort(company.trialEndsAt, false)}`;
  if (company.currentPeriodEnd) return `Renueva ${formatDateShort(company.currentPeriodEnd, false)}`;
  return null;
}

function CreditsCell({ company }: { company: AdminCompanyListItem }) {
  const total = company.creditsPlan + company.creditsBonus;
  return (
    <div className="min-w-[9rem]">
      <p className="text-sm tabular-nums text-dash-ink">
        <span className="font-k-display font-semibold">{formatCredits(company.creditsRemaining)}</span>
        <span className="text-dash-faint"> disp. de {formatCredits(total)}</span>
      </p>
      <div className="mt-1.5">
        <AdminProgressBar
          value={company.creditsUsed}
          max={total}
          label={`Créditos usados de ${company.name}`}
        />
      </div>
    </div>
  );
}

export default function AdminCompaniesList() {
  const { searchParams, setParams } = useAdminNavigation();
  const search = useUrlSearch();
  const status = parseCompanyStatusFilter(searchParams.get("estado"));
  const sort = parseCompanySort(searchParams.get("orden"));
  const owner = parseCompanyOwnerFilter(searchParams.get("cuentas"));
  const page = Math.max(1, Number(searchParams.get("pagina")) || 1);
  const { user } = useUser();
  const accountManagerId = owner === "mias" ? user?.id ?? null : null;

  const { data, loading, error } = useQuery<AdminCompaniesListResponse>(
    ADMIN_COMPANIES_LIST_QUERY,
    {
      variables: {
        input: {
          search: search.query || null,
          status,
          sort,
          accountManagerId,
          take: ADMIN_PAGE_SIZE,
          skip: (page - 1) * ADMIN_PAGE_SIZE,
        },
      },
      fetchPolicy: "cache-and-network",
    },
  );

  const rows = data?.adminCompanies.items ?? [];
  const total = data?.adminCompanies.total ?? 0;
  const statusOptions = useMemo(() => {
    const counts = new Map(
      (data?.adminCompanies.statusCounts ?? []).map((c) => [c.key, c.count]),
    );
    return COMPANY_STATUS_FILTERS.map((option) => {
      const count = counts.get(option.value);
      return {
        value: option.value,
        label: option.label,
        count: count || null,
        // Color layer: the dot repeats the tint of the status pill ("Todas" has none).
        dot:
          option.value === "all"
            ? undefined
            : TONE_FILL_CLASS[option.value === "none" ? "gray" : subscriptionStatusTone(option.value)],
      };
    });
  }, [data?.adminCompanies.statusCounts]);

  // Entra al 360 conservando filtros y página en la URL: "atrás" vuelve igual.
  const openCompany = (id: string) =>
    setParams({ empresa: id, detalle: null, sub: null, persona: null }, "push");

  return (
    <div className="flex flex-col gap-4" data-tour="admin-clientes">
      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search.value}
          onChange={search.setValue}
          placeholder="Buscar empresa, correo o alguien de su equipo"
        />
        <AdminFilterChips
          label="Estado"
          options={statusOptions}
          value={status}
          onChange={(value) =>
            setParams({ estado: value === "all" ? null : value, pagina: null })
          }
        />
        <AdminFilterChips
          label="Orden"
          options={[...COMPANY_SORT_OPTIONS]}
          value={sort}
          onChange={(value) =>
            setParams({ orden: value === "recent" ? null : value, pagina: null })
          }
        />
        <AdminFilterChips
          label="Cuentas"
          options={[...COMPANY_OWNER_FILTERS]}
          value={owner}
          onChange={(value) =>
            setParams({ cuentas: value === "todas" ? null : value, pagina: null })
          }
        />
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar la lista de negocios.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="No hay empresas que coincidan"
          description={
            owner === "mias"
              ? "Todavía no tienes cuentas asignadas. Asígnalas desde el 360 de cada empresa."
              : "Prueba otro estado o busca por el correo de alguien del equipo."
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5 md:hidden">
            {rows.map((company) => (
              <li key={company.id}>
                <button
                  type="button"
                  onClick={() => openCompany(company.id)}
                  className={PHONE_CARD_CLASS}
                >
                  <div className="flex items-start gap-3">
                    <DashAvatar name={company.name} tone="person" toneKey={company.id} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                        {company.name}
                      </p>
                      <p className={cn(MONO_META_CLASS, "mt-0.5 truncate")}>
                        {company.owner
                          ? formatPersonName(company.owner.name, company.owner.lastName)
                          : "Sin equipo"}
                        {company.owner?.email ? ` · ${company.owner.email}` : ""}
                      </p>
                    </div>
                    {company.health ? (
                      <span className="shrink-0">
                        <HealthBadge score={company.health.score} label={company.health.label} />
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <AdminStatusBadge label={company.planName ?? "Sin plan"} className={NEUTRAL_PILL_CLASS} />
                    {company.subscriptionStatus ? (
                      <SubscriptionStatusBadge status={company.subscriptionStatus} />
                    ) : null}
                    {company.suspendedAt ? (
                      <AdminStatusBadge label="Suspendida" tone="danger" />
                    ) : null}
                    {company.health?.flags.length ? (
                      <HealthSignals flags={company.health.flags} compact />
                    ) : null}
                  </div>
                  <div className="mt-3">
                    <CreditsCell company={company} />
                  </div>
                  <p className="mt-3 text-xs text-dash-muted">
                    {company.usersCount} en el equipo · {formatCredits(company.leadsCount)} leads
                  </p>
                  <p className="mt-1 text-xs text-dash-faint">
                    {formatLastAccess(company, "Nadie ha entrado", "Último acceso: ")}
                    {managerHint(company) ? ` · ${managerHint(company)}` : ""}
                  </p>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto md:block")}>
            <table className="w-full min-w-[1020px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Empresa</th>
                  <th className={TH_CLASS}>Plan</th>
                  <th className={TH_CLASS}>Salud</th>
                  <th className={TH_CLASS}>Créditos del mes</th>
                  <th className={cn(TH_CLASS, "text-right")}>Equipo</th>
                  <th className={cn(TH_CLASS, "text-right")}>Leads</th>
                  <th className={TH_CLASS}>Último acceso</th>
                  <th className={cn(TH_CLASS, "w-10")}>
                    <span className="sr-only">Abrir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((company) => (
                  <tr
                    key={company.id}
                    onClick={() => openCompany(company.id)}
                    className={cn("group", CLICK_ROW_CLASS)}
                  >
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-top")}>
                      <div className="flex items-start gap-3">
                        <DashAvatar name={company.name} tone="person" toneKey={company.id} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openCompany(company.id);
                              }}
                              className={NAME_BUTTON_CLASS}
                            >
                              {company.name}
                            </button>
                            {company.isTest ? (
                              <AdminStatusBadge label="Prueba interna" className={NEUTRAL_PILL_CLASS} />
                            ) : null}
                            {company.suspendedAt ? (
                              <AdminStatusBadge label="Suspendida" tone="danger" />
                            ) : null}
                          </div>
                          <p className={cn(MONO_META_CLASS, "mt-0.5")}>
                            Alta {formatDateShort(company.createdAt, false)}
                            {company.owner?.email ? ` · ${company.owner.email}` : ""}
                          </p>
                          {managerHint(company) ? (
                            <p className="mt-0.5 text-xs text-dash-faint">{managerHint(company)}</p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-top")}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminStatusBadge label={company.planName ?? "Sin plan"} className={NEUTRAL_PILL_CLASS} />
                        {company.subscriptionStatus ? (
                          <SubscriptionStatusBadge status={company.subscriptionStatus} />
                        ) : null}
                      </div>
                      {periodHint(company) ? (
                        <p className="mt-1.5 text-xs text-dash-faint">{periodHint(company)}</p>
                      ) : null}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-top")}>
                      {company.health ? (
                        <>
                          <HealthBadge score={company.health.score} label={company.health.label} />
                          {company.health.flags.length ? (
                            <div className="mt-1.5">
                              <HealthSignals flags={company.health.flags} compact />
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-xs text-dash-faint">—</span>
                      )}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-top")}>
                      <CreditsCell company={company} />
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 text-right align-top font-k-display font-semibold tabular-nums text-dash-ink")}>
                      {company.usersCount}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 text-right align-top font-k-display font-semibold tabular-nums text-dash-ink")}>
                      {formatCredits(company.leadsCount)}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-top text-[13px] text-dash-muted")}>
                      {formatLastAccess(company, "Nunca")}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-2 py-3 align-top text-dash-faint transition-colors group-hover:text-dash-ink")}>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalCount={total}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={(next) => setParams({ pagina: next > 1 ? String(next) : null })}
          />
        </>
      )}
    </div>
  );
}
