"use client";

import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Role } from "kadesh/constants/constans";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { ADMIN_USERS_QUERY, type AdminUsersResponse } from "../queries";
import { ADMIN_PAGE_SIZE, ROLE_LABELS } from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useUrlSearch } from "../hooks/useUrlSearch";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminAvatar,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "../ui";
import { cn } from "kadesh/utils/cn";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_CLASS } from "../analytics/analyticsStyles";
import {
  MONO_META_CLASS,
  NAME_BUTTON_CLASS,
  NEUTRAL_PILL_CLASS,
  PHONE_CARD_CLASS,
  tonePill,
} from "./clientsStyles";

const ROLE_FILTERS = [
  { value: "all", label: "Todos" },
  { value: Role.ADMIN, label: ROLE_LABELS[Role.ADMIN] },
  { value: Role.ADMIN_COMPANY, label: ROLE_LABELS[Role.ADMIN_COMPANY] },
  { value: Role.GERENCIA, label: ROLE_LABELS[Role.GERENCIA] },
  { value: Role.VENDEDOR, label: ROLE_LABELS[Role.VENDEDOR] },
  { value: Role.USER_COMPANY, label: ROLE_LABELS[Role.USER_COMPANY] },
  { value: Role.USER, label: ROLE_LABELS[Role.USER] },
];

const COMPANY_FILTERS = [
  { value: "all", label: "Todas" },
  { value: "con", label: "Con empresa" },
  { value: "sin", label: "Sin empresa" },
] as const;

type CompanyFilter = (typeof COMPANY_FILTERS)[number]["value"];

/** Role pill: gray for everyone except Kadesh staff (violet, the Personas tone), so they stand out. */
function roleBadgeClass(role: string) {
  return role === Role.ADMIN ? tonePill("violet") : NEUTRAL_PILL_CLASS;
}

export default function AdminPeopleList() {
  const { searchParams, setParams } = useAdminNavigation();
  const search = useUrlSearch();
  const role = ROLE_FILTERS.find((r) => r.value === searchParams.get("rol"))?.value ?? "all";
  const companyFilter: CompanyFilter =
    COMPANY_FILTERS.find((f) => f.value === searchParams.get("conEmpresa"))?.value ?? "all";
  const page = Math.max(1, Number(searchParams.get("pagina")) || 1);

  const where = useMemo(() => {
    const filters: Record<string, unknown>[] = [];
    if (search.query) {
      filters.push({
        OR: [
          { name: { contains: search.query, mode: "insensitive" } },
          { lastName: { contains: search.query, mode: "insensitive" } },
          { email: { contains: search.query, mode: "insensitive" } },
          { company: { name: { contains: search.query, mode: "insensitive" } } },
        ],
      });
    }
    if (role !== "all") filters.push({ roles: { some: { name: { equals: role } } } });
    if (companyFilter === "sin") filters.push({ company: null });
    if (companyFilter === "con") filters.push({ NOT: [{ company: null }] });
    if (filters.length === 0) return {};
    if (filters.length === 1) return filters[0];
    return { AND: filters };
  }, [search.query, role, companyFilter]);

  const { data, loading, error } = useQuery<AdminUsersResponse>(ADMIN_USERS_QUERY, {
    variables: { where, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE },
    fetchPolicy: "cache-and-network",
  });

  const users = data?.users ?? [];
  const totalCount = data?.usersCount ?? 0;

  // Con empresa → 360 de la empresa con la persona en foco. Sin empresa → su ficha.
  const openPerson = (userId: string, companyId: string | null | undefined) =>
    setParams(
      companyId
        ? { empresa: companyId, persona: userId, detalle: null, sub: null }
        : { usuario: userId },
      "push",
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <AdminSearchInput
          value={search.value}
          onChange={search.setValue}
          placeholder="Buscar por nombre, correo o empresa"
        />
        <AdminFilterChips
          label="Rol"
          options={ROLE_FILTERS}
          value={role}
          onChange={(value) => setParams({ rol: value === "all" ? null : value, pagina: null })}
        />
        <AdminFilterChips
          label="Empresa"
          options={[...COMPANY_FILTERS]}
          value={companyFilter}
          onChange={(value) =>
            setParams({ conEmpresa: value === "all" ? null : value, pagina: null })
          }
        />
      </div>

      {error ? (
        <AdminErrorState message="No se pudo cargar la lista de personas." />
      ) : loading && users.length === 0 ? (
        <AdminLoadingRows />
      ) : users.length === 0 ? (
        <AdminEmptyState
          title="No hay personas con ese filtro"
          description="Prueba otro rol o borra la búsqueda."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5 md:hidden">
            {users.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => openPerson(user.id, user.company?.id)}
                  className={PHONE_CARD_CLASS}
                >
                  <div className="flex items-start gap-3">
                    <AdminAvatar name={user.name} lastName={user.lastName} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                        {formatPersonName(user.name, user.lastName, user.secondLastName)}
                      </p>
                      <p className={cn(MONO_META_CLASS, "mt-0.5 break-all")}>
                        {user.email ?? "Sin correo"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 truncate text-sm text-dash-ink">
                    {user.company?.name ?? <span className="text-dash-faint">Sin empresa</span>}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(user.roles ?? []).map((r) => (
                      <AdminStatusBadge
                        key={`${user.id}-${r.name}`}
                        label={ROLE_LABELS[r.name] ?? r.name}
                        className={roleBadgeClass(r.name)}
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs text-dash-muted">
                    Alta {formatDateShort(user.createdAt, false)} ·{" "}
                    {user.lastLoginAt
                      ? `Último acceso ${formatDate(user.lastLoginAt)}`
                      : "Nunca ha entrado"}
                  </p>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto md:block")}>
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Persona</th>
                  <th className={TH_CLASS}>Rol</th>
                  <th className={TH_CLASS}>Empresa</th>
                  <th className={TH_CLASS}>Alta</th>
                  <th className={TH_CLASS}>Último acceso</th>
                  <th className={cn(TH_CLASS, "w-10")}>
                    <span className="sr-only">Abrir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => openPerson(user.id, user.company?.id)}
                    className={cn("group", CLICK_ROW_CLASS)}
                  >
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-middle")}>
                      <div className="flex items-center gap-3">
                        <AdminAvatar name={user.name} lastName={user.lastName} size={32} />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPerson(user.id, user.company?.id);
                            }}
                            className={NAME_BUTTON_CLASS}
                          >
                            {formatPersonName(user.name, user.lastName, user.secondLastName)}
                          </button>
                          <div className={cn(MONO_META_CLASS, "mt-0.5")}>{user.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-middle")}>
                      <div className="flex flex-wrap gap-1">
                        {(user.roles ?? []).length === 0 ? (
                          <span className="text-dash-faint">—</span>
                        ) : (
                          user.roles.map((r) => (
                            <AdminStatusBadge
                              key={`${user.id}-${r.name}`}
                              label={ROLE_LABELS[r.name] ?? r.name}
                              className={roleBadgeClass(r.name)}
                            />
                          ))
                        )}
                      </div>
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-3 py-3 align-middle text-dash-ink")}>
                      {user.company?.name ?? <span className="text-dash-faint">Sin empresa</span>}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "whitespace-nowrap px-3 py-3 align-middle text-[13px] text-dash-muted")}>
                      {formatDateShort(user.createdAt, false)}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "whitespace-nowrap px-3 py-3 align-middle text-[13px] text-dash-muted")}>
                      {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Nunca"}
                    </td>
                    <td className={cn(TD_BASE_CLASS, "px-2 py-3 align-middle text-dash-faint transition-colors group-hover:text-dash-ink")}>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalCount={totalCount}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={(next) => setParams({ pagina: next > 1 ? String(next) : null })}
          />
        </>
      )}
    </div>
  );
}
