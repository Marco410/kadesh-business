"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Edit02Icon } from "@hugeicons/core-free-icons";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  COMPANY_USER_COMPANY_USERS_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
  type CompanyUserCompanyUsersResponse,
  type CompanyUserCompanyUsersVariables,
} from "kadesh/components/profile/sales/queries";
import { Role } from "kadesh/constants/constans";
import { Routes } from "kadesh/core/routes";
import { useUser } from "kadesh/utils/UserContext";
import { canManageCompanyUsers } from "kadesh/utils/user-roles";
import RoleAccessDeniedSection from "kadesh/components/profile/sales/RoleAccessDeniedSection";
import AddCompanyUserForm from "kadesh/components/profile/sales/workspaces/members/AddCompanyUserForm";
import { DashAvatar } from "kadesh/components/app-shell";
import {
  FOCUS_RING_CLASS,
  META_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

export default function AgregarUsuarioCompanySection() {
  const { user, loading: sessionLoading, sessionPending } = useUser();
  // Sesión sin confirmar por red: se espera, no se manda al login.
  const userLoading = sessionLoading || sessionPending;
  const userId = user?.id ?? "";
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;

  const { data: usersData, loading: listLoading } = useQuery<
    CompanyUserCompanyUsersResponse,
    CompanyUserCompanyUsersVariables
  >(COMPANY_USER_COMPANY_USERS_QUERY, {
    variables: {
      where: {
        company: companyId ? { id: { equals: companyId } } : undefined,
        roles: { some: { name: { equals: Role.USER_COMPANY } } },
      },
    },
    skip: !companyId,
    fetchPolicy: "cache-and-network",
  });

  const companyUsers = usersData?.users ?? [];

  const listRefetchQueries = useMemo(
    () =>
      companyId
        ? [
            {
              query: COMPANY_USER_COMPANY_USERS_QUERY,
              variables: {
                where: {
                  company: { id: { equals: companyId } },
                  roles: { some: { name: { equals: Role.USER_COMPANY } } },
                },
              },
            },
          ]
        : [],
    [companyId]
  );

  if (userLoading) {
    return (
      <div className="max-w-7xl mx-auto flex justify-center py-20">
        <span
          className={`size-10 ${SPINNER_CLASS}`}
          aria-hidden
        />
      </div>
    );
  }

  if (!canManageCompanyUsers(user)) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <RoleAccessDeniedSection
          title="No tienes acceso"
          description="Solo administradores de empresa pueden dar de alta usuarios con rol de empresa."
          backHref={`${Routes.panel}?tab=workspaces`}
          backLabel="Volver a Espacios"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6">
        <Link
          href={`${Routes.panel}?tab=workspaces`}
          className={`inline-flex items-center gap-1.5 rounded-sm text-sm text-dash-muted hover:text-dash-ink ${FOCUS_RING_CLASS}`}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          Volver a Espacios
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AddCompanyUserForm
          companyId={companyId}
          editingId={editingId}
          onEditingIdChange={setEditingId}
          listRefetchQueries={listRefetchQueries}
        />

        <div className="overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface">
          <h2 className="flex items-baseline justify-between gap-3 border-b border-dash-line px-4 py-3.5 sm:px-5">
            <span className={META_CLASS}>Usuarios empresa</span>
            <span className="font-k-display text-lg font-bold tabular-nums tracking-[-0.02em] text-dash-ink">
              ({companyUsers.length})
            </span>
          </h2>
          <div className="p-4">
            {!companyId ? (
              <p className="text-sm text-dash-muted">
                Sin empresa asignada.
              </p>
            ) : listLoading && companyUsers.length === 0 ? (
              <div className="flex justify-center py-10">
                <span className={`size-8 ${SPINNER_CLASS}`} />
              </div>
            ) : companyUsers.length === 0 ? (
              <p className="text-sm text-dash-muted">
                Aún no hay usuarios con rol empresa. Crea uno con el formulario.
              </p>
            ) : (
              <ul className="space-y-2">
                {companyUsers.map((u) => (
                  <li
                    key={u.id}
                    className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 ${
                      editingId === u.id
                        ? "border-dash-ink bg-dash-surface-2"
                        : "border-dash-line bg-dash-surface"
                    }`}
                  >
                    <DashAvatar
                      name={[u.name, u.lastName].filter(Boolean).join(" ") || u.email || "?"}
                      tone="person"
                      toneKey={u.id}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-dash-ink">
                        {[u.name, u.lastName].filter(Boolean).join(" ") || "—"}
                      </p>
                      <p className="text-sm text-dash-muted truncate">
                        {u.email || "Sin correo"}
                      </p>
                      {u.phone && (
                        <p className="mt-0.5 font-k-mono text-[0.7rem] text-dash-muted">
                          {u.phone}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {user?.id === u.id && (
                        <span className="inline-flex h-[22px] items-center rounded-full bg-tint-gray px-2 text-[0.74rem] font-semibold text-tint-gray-fg">
                          Tú
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(u.id)}
                        aria-label="Editar"
                        className={`grid size-10 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`}
                        title="Editar"
                      >
                        <HugeiconsIcon icon={Edit02Icon} size={18} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
