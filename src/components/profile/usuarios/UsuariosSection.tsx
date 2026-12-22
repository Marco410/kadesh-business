"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Edit02Icon,
  LockIcon,
  Search01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { DashAvatar, ToneIcon } from "kadesh/components/app-shell";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import RoleAccessDeniedSection from "kadesh/components/profile/sales/RoleAccessDeniedSection";
import UserEditorForm from "kadesh/components/profile/usuarios/UserEditorForm";
import {
  COMPANY_USERS_MANAGE_QUERY,
  type CompanyUserManageRow,
  type CompanyUsersManageResponse,
  type CompanyUsersManageVariables,
} from "kadesh/components/profile/usuarios/queries";
import {
  ASSIGNABLE_ROLE_LABELS,
  normalizePermissions,
  type AssignableCompanyRole,
} from "kadesh/components/profile/usuarios/permissions";
import { ROLE_LABELS } from "kadesh/components/admin/constants";
import { Routes } from "kadesh/core/routes";
import { useUser } from "kadesh/utils/UserContext";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  CARD_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
  PAGE_TITLE_CLASS,
  PERSON_EMAIL_CLASS,
  PERSON_NAME_CLASS,
  ROW_ICON_BUTTON_CLASS,
  SEARCH_INPUT_CLASS,
  SECTION_TONE,
  SPINNER_CLASS,
  STATE_CARD_CLASS,
  TABLE_WRAP_CLASS,
  TD_CLASS,
  TH_CLASS,
  accessChipClass,
  roleChipClass,
  type AccessTone,
} from "kadesh/components/profile/usuarios/usuariosStyles";
import {
  canManageCompanyUsers,
  isAdminCompanyUser,
  isGerenciaUser,
  isProtectedCompanyUser,
} from "kadesh/utils/user-roles";

function formatName(user: CompanyUserManageRow): string {
  return [user.name, user.lastName].filter(Boolean).join(" ") || "Sin nombre";
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function roleLabels(user: CompanyUserManageRow): string {
  const labels = (user.roles ?? [])
    .map((r) => ROLE_LABELS[r.name] ?? r.name)
    .filter(Boolean);
  return labels.length > 0 ? labels.join(", ") : "Sin rol";
}

/** Role chips of a row: the assignable roles, or every role label when there is none (same copy as before). */
function roleChips(user: CompanyUserManageRow): Array<{ key: string; label: string }> {
  const assignable = (user.roles ?? [])
    .map((r) => r.name)
    .filter((name): name is AssignableCompanyRole => name in ASSIGNABLE_ROLE_LABELS);
  if (assignable.length > 0) {
    return assignable.map((role) => ({ key: role, label: ASSIGNABLE_ROLE_LABELS[role] }));
  }
  const all = (user.roles ?? []).map((r) => ({ key: r.name, label: ROLE_LABELS[r.name] ?? r.name }));
  return all.length > 0 ? all : [{ key: "none", label: roleLabels(user) }];
}

/** Access chip: copy as before; tone by how module access is decided (see usuariosStyles). */
function accessState(user: CompanyUserManageRow): { label: string; tone: AccessTone } {
  const perms = normalizePermissions(user.permissions);
  if (!perms) return { label: "Acceso por rol (sin lista)", tone: "gray" };
  const n = perms.length;
  return {
    label: `${n} permiso${n === 1 ? "" : "s"} asignado${n === 1 ? "" : "s"}`,
    tone: n > 0 ? "green" : "amber",
  };
}

/** Mono meta under the title, from the list already loaded (no extra request). */
function headerMeta(users: CompanyUserManageRow[], shown: number, searching: boolean): string {
  const total = users.length;
  const count = searching
    ? `${shown} de ${total} usuarios`
    : `${total} ${total === 1 ? "usuario" : "usuarios"}`;
  const has = (role: string) => users.filter((u) => u.roles?.some((r) => r.name === role)).length;
  const gerencia = has("gerencia");
  const vendedores = has("vendedor");
  return [
    count,
    gerencia > 0 ? `${gerencia} gerencia` : null,
    vendedores > 0 ? `${vendedores} ${vendedores === 1 ? "vendedor" : "vendedores"}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function UsuariosSection() {
  const { user, loading: sessionLoading, sessionPending } = useUser();
  // Sesión sin confirmar por red: se espera, no se manda al login.
  const userLoading = sessionLoading || sessionPending;
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editingUser, setEditingUser] = useState<CompanyUserManageRow | null>(
    null,
  );
  const [searchInput, setSearchInput] = useState("");

  const { data: companyData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: user?.id ?? "" } },
    skip: !user?.id,
  });
  const companyId = companyData?.user?.company?.id ?? null;

  const {
    data: usersData,
    loading: listLoading,
    refetch,
  } = useQuery<CompanyUsersManageResponse, CompanyUsersManageVariables>(
    COMPANY_USERS_MANAGE_QUERY,
    {
      variables: {
        where: {
          company: companyId ? { id: { equals: companyId } } : undefined,
        },
      },
      skip: !companyId,
      fetchPolicy: "cache-and-network",
    },
  );

  const canManage = canManageCompanyUsers(user);
  const isGerenciaOnly = isGerenciaUser(user) && !isAdminCompanyUser(user);

  const users = useMemo(() => {
    const rows = usersData?.users ?? [];
    if (!isGerenciaOnly) return rows;
    return rows.filter((row) => !isProtectedCompanyUser(row));
  }, [usersData?.users, isGerenciaOnly]);

  const filteredUsers = useMemo(() => {
    const q = normalizeSearch(searchInput);
    if (!q) return users;
    return users.filter((row) => {
      const hay = normalizeSearch(
        [formatName(row), row.email ?? "", roleLabels(row)].join(" "),
      );
      return hay.includes(q);
    });
  }, [users, searchInput]);

  if (userLoading) {
    return (
      <div className="flex justify-center py-20">
        <span className={cn(SPINNER_CLASS, "size-10")} aria-hidden />
      </div>
    );
  }

  if (!canManage) {
    return (
      <RoleAccessDeniedSection
        title="Solo administración y Gerencia gestionan usuarios"
        description="Pide acceso al administrador de tu empresa si necesitas agregar personas o cambiar permisos."
        backHref={`${Routes.panel}?tab=inicio`}
        backLabel="Volver al inicio"
      />
    );
  }

  if (!companyId) {
    return (
      <div className={STATE_CARD_CLASS}>
        <p className="text-sm text-dash-muted">
          Asocia una empresa a tu cuenta para gestionar usuarios.
        </p>
      </div>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <UserEditorForm
        companyId={companyId}
        editingUser={mode === "edit" ? editingUser : null}
        onCancel={() => {
          setMode("list");
          setEditingUser(null);
        }}
        onDone={() => {
          setMode("list");
          setEditingUser(null);
        }}
        listRefetch={refetch}
      />
    );
  }

  const openCreate = () => {
    setEditingUser(null);
    setMode("create");
  };
  const openEdit = (row: CompanyUserManageRow) => {
    setEditingUser(row);
    setMode("edit");
  };
  const showMeta = !listLoading || users.length > 0;
  const rows = filteredUsers.map((row) => ({
    row,
    name: formatName(row),
    isSelf: row.id === user?.id,
    canEdit:
      isAdminCompanyUser(user) ||
      (!isProtectedCompanyUser(row) && isGerenciaUser(user)),
    roles: roleChips(row),
    access: accessState(row),
  }));
  type RowView = (typeof rows)[number];

  const nameBlock = (view: RowView) => (
    <span className="flex min-w-0 items-center gap-3">
      <DashAvatar name={view.name} tone="person" toneKey={view.row.id} size="md" />
      <span className="min-w-0">
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className={PERSON_NAME_CLASS}>{view.name}</span>
          {view.isSelf ? (
            <span className="shrink-0 font-k-mono text-[0.68rem] text-dash-faint">(tú)</span>
          ) : null}
        </span>
        <span className={cn(PERSON_EMAIL_CLASS, "mt-0.5 block")}>
          {view.row.email ?? "Sin correo"}
        </span>
      </span>
    </span>
  );

  const roleList = (view: RowView) => (
    <span className="flex flex-wrap gap-1.5">
      {view.roles.map((role) => (
        <span key={role.key} className={roleChipClass(role.key)}>
          {role.label}
        </span>
      ))}
    </span>
  );

  const accessChip = (view: RowView) => (
    <span className={accessChipClass(view.access.tone)}>
      <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
      {view.access.label}
    </span>
  );

  const rowAction = (view: RowView) =>
    view.canEdit ? (
      <button
        type="button"
        onClick={() => openEdit(view.row)}
        className={ROW_ICON_BUTTON_CLASS}
        aria-label={`Editar ${view.name}`}
      >
        <HugeiconsIcon icon={Edit02Icon} size={17} strokeWidth={1.8} />
      </button>
    ) : (
      <span className="inline-flex h-[24px] shrink-0 items-center gap-1 rounded-full border border-dash-line bg-dash-surface-2 px-2.5 font-k-mono text-[0.68rem] text-dash-soft">
        <HugeiconsIcon icon={LockIcon} size={12} strokeWidth={1.8} aria-hidden />
        Protegido
      </span>
    );

  return (
    <div className="min-w-0 space-y-6" data-tour="usuarios-section">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Usuarios = teal). */}
          <ToneIcon icon={UserMultiple02Icon} tone={SECTION_TONE} size="page" />
          <h2 className={PAGE_TITLE_CLASS}>Usuarios</h2>
        </div>
        {showMeta ? (
          <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>
            {headerMeta(users, filteredUsers.length, Boolean(searchInput.trim()))}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-dash-muted">
          Personas de tu empresa, roles y acceso a módulos.
        </p>
        <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-72 lg:flex-none">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dash-faint">
              <HugeiconsIcon icon={Search01Icon} size={17} />
            </span>
            <input
              type="search"
              placeholder="Buscar por nombre o correo…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={SEARCH_INPUT_CLASS}
              aria-label="Buscar usuarios"
            />
          </div>
          <button
            type="button"
            data-tour="usuarios-add"
            onClick={openCreate}
            className={cn(ACCENT_PILL_CLASS, "h-11 justify-between pr-1 pl-[18px] text-[0.95rem]")}
          >
            Nuevo usuario
            <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
              <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
            </span>
          </button>
        </div>
      </div>

      {listLoading && users.length === 0 ? (
        <div className={cn(CARD_CLASS, "divide-y divide-dash-line overflow-hidden")}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3.5 py-3.5">
              <span className="dash-shimmer size-10 shrink-0 rounded-full" />
              <span className="min-w-0 flex-1 space-y-2">
                <span className="dash-shimmer block h-3 w-36 rounded-full" />
                <span className="dash-shimmer block h-2.5 w-48 max-w-full rounded-full" />
              </span>
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-12 text-center">
          <ToneIcon icon={UserMultiple02Icon} tone={SECTION_TONE} size="page" className="mx-auto mb-4" />
          <p className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
            Aún no hay usuarios
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-dash-muted">
            Crea el primero para asignarle rol, permisos y sumarlo a un espacio
            de trabajo.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className={cn(GHOST_PILL_CLASS, "mt-5 h-11 px-5 text-sm")}
          >
            <HugeiconsIcon icon={Add01Icon} size={17} />
            Crear usuario
          </button>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className={cn(STATE_CARD_CLASS, "text-center")}>
          <p className="text-sm text-dash-muted">
            Nadie coincide con &quot;{searchInput.trim()}&quot;.
          </p>
        </div>
      ) : (
        <div className={TABLE_WRAP_CLASS}>
          {/* <md: one compact row per person. */}
          <ul className="divide-y divide-dash-line md:hidden">
            {rows.map((view) => (
              <li key={view.row.id} className="px-3.5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">{nameBlock(view)}</div>
                  {rowAction(view)}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-[52px]">
                  {view.roles.map((role) => (
                    <span key={role.key} className={roleChipClass(role.key)}>
                      {role.label}
                    </span>
                  ))}
                  {accessChip(view)}
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Usuario</th>
                  <th className={TH_CLASS}>Roles</th>
                  <th className={TH_CLASS}>Acceso</th>
                  <th className={cn(TH_CLASS, "w-16")}>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((view) => (
                  <tr
                    key={view.row.id}
                    className="text-dash-soft transition-colors hover:bg-dash-hover [&:last-child>td]:border-b-0"
                  >
                    <td className={cn(TD_CLASS, "max-w-[22rem]")}>{nameBlock(view)}</td>
                    <td className={TD_CLASS}>{roleList(view)}</td>
                    <td className={TD_CLASS}>{accessChip(view)}</td>
                    <td className={cn(TD_CLASS, "text-right")}>{rowAction(view)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
