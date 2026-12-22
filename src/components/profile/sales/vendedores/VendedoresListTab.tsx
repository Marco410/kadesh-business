"use client";

import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import { PLAN_FEATURE_KEYS, Role } from "kadesh/constants/constans";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserGroupIcon, Search01Icon, UserAdd02Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  COMPANY_VENDEDORES_WITH_STATS_QUERY,
  type CompanyVendedoresWithStatsResponse,
  type CompanyVendedoresWithStatsVariables,
} from "./queries";
import VendedorCard from "./VendedorCard";
import VendedorDetailModal from "./VendedorDetailModal";
import { hasPlanFeature } from "../helpers/plan-features";
import { Routes } from "kadesh/core/routes";
import { useRouter } from "next/navigation";
import { useSubscription } from "../SubscriptionContext";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { canManageCompanyUsers } from "kadesh/utils/user-roles";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  CARD_CLASS,
  SEARCH_INPUT_CLASS,
  SECTION_TONE,
  SPINNER_CLASS,
  STATE_CARD_CLASS,
} from "./vendedoresStyles";

/** Counts for the section header meta, taken from the list already loaded. */
export interface VendedoresListSummary {
  total: number;
  shown: number;
  verified: number;
}

export interface VendedoresListTabProps {
  userId: string;
  /** Reports the loaded counts so the section header can show them (no extra request). */
  onSummaryChange?: (summary: VendedoresListSummary | null) => void;
}

function formatName(
  name: string,
  lastName: string | null,
  secondLastName: string | null
): string {
  return [name, lastName, secondLastName].filter(Boolean).join(" ");
}

/** Normaliza texto para búsqueda: quita acentos y diacríticos. */
function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export default function VendedoresListTab({ userId, onSummaryChange }: VendedoresListTabProps) {
  const router = useRouter();
  const { user } = useUser();
  const [searchInput, setSearchInput] = useState("");
  const [selectedVendedorId, setSelectedVendedorId] = useState<string | null>(null);
  const { subscription } = useSubscription();
  const canCreateVendedores = can(
    user,
    PERMISSION_KEYS.VENDEDORES_CREAR,
    () => canManageCompanyUsers(user),
  );

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;

  const { data: vendedoresData, loading, error, refetch } = useQuery<
    CompanyVendedoresWithStatsResponse,
    CompanyVendedoresWithStatsVariables
  >(COMPANY_VENDEDORES_WITH_STATS_QUERY, {
    variables: {
      where: {
        company: companyId ? { id: { equals: companyId } } : undefined,
        roles: { some: { name: { equals: Role.VENDEDOR } } },
      },
    },
    skip: !companyId,
  });

  const vendedores = useMemo(() => vendedoresData?.users ?? [], [vendedoresData]);

  const filteredVendedores = useMemo(() => {
    const query = normalizeSearch(searchInput);
    if (!query) return vendedores;
    return vendedores.filter((v) => {
      const fullName = normalizeSearch(
        formatName(v.name, v.lastName, v.secondLastName)
      );
      return fullName.includes(query);
    });
  }, [vendedores, searchInput]);

  const hasList = Boolean(vendedoresData?.users);
  const total = vendedores.length;
  const shown = filteredVendedores.length;
  const verified = useMemo(
    () => vendedores.filter((v) => v.salesPersonVerified).length,
    [vendedores],
  );
  useEffect(() => {
    onSummaryChange?.(hasList ? { total, shown, verified } : null);
  }, [onSummaryChange, hasList, total, shown, verified]);

  if (!companyId) {
    return (
      <div className={STATE_CARD_CLASS}>
        <p className="text-sm text-dash-muted">
          No tienes una empresa asociada. Asocia un negocio desde la sección de ventas para gestionar vendedores.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={cn(CARD_CLASS, "flex min-h-[200px] items-center justify-center p-8")}>
        <div className="text-center">
          <div className={cn(SPINNER_CLASS, "mx-auto size-8")} />
          <p className="mt-3 text-sm text-dash-muted">Cargando vendedores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[20px] border border-tint-red-fg/30 bg-tint-red p-6">
        <p className="text-sm text-tint-red-fg">
          {friendlyErrorText(error, "No se pudieron cargar los vendedores. Intenta de nuevo.")}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dash-muted">
          Lista de vendedores de tu empresa y sus métricas.
        </p>
        <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dash-muted">
              <HugeiconsIcon icon={Search01Icon} size={17} strokeWidth={1.8} />
            </span>
            <input
              type="search"
              placeholder="Buscar por nombre..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={SEARCH_INPUT_CLASS}
              aria-label="Buscar vendedores por nombre"
            />
          </div>
          {canCreateVendedores &&
            hasPlanFeature(
              subscription?.planFeatures,
              PLAN_FEATURE_KEYS.SALES_PERSON_MANAGEMENT,
            ) && (
            // The one primary action of the list: strong orange split pill.
            <button
              type="button"
              onClick={() => router.push(Routes.panelAddSalesperson)}
              className={cn(ACCENT_PILL_CLASS, "h-11 justify-between pr-1 pl-[18px] text-[0.95rem]")}
            >
              Gestionar vendedores
              <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
                <HugeiconsIcon icon={UserAdd02Icon} size={17} strokeWidth={2} />
              </span>
            </button>
          )}
        </div>
      </div>

      {vendedores.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-10 text-center">
          <ToneIcon icon={UserGroupIcon} tone={SECTION_TONE} size="page" className="mx-auto mb-4" />
          <p className="mx-auto max-w-sm text-sm text-dash-muted">
            Aún no hay vendedores en tu empresa. Agrégalos desde la configuración de tu plan.
          </p>
        </div>
      ) : searchInput.trim() && filteredVendedores.length === 0 ? (
        <div className={cn(STATE_CARD_CLASS, "text-center")}>
          <p className="text-sm text-dash-muted">
            No hay vendedores que coincidan con &quot;{searchInput.trim()}&quot;.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVendedores.map((v) => (
            <VendedorCard
              key={v.id}
              vendedor={v}
              onViewDetail={setSelectedVendedorId}
            />
          ))}
        </div>
      )}

      <VendedorDetailModal
        vendedorId={selectedVendedorId}
        isOpen={selectedVendedorId != null}
        onClose={() => {
          setSelectedVendedorId(null);
          void refetch();
        }}
      />
    </>
  );
}
