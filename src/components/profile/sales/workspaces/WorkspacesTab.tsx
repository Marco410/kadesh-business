"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowRight01Icon,
  DashboardSquare01Icon,
  FolderIcon,
  Settings02Icon,
  UserMultiple02Icon,
  WorkIcon,
} from "@hugeicons/core-free-icons";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import { Role } from "kadesh/constants/constans";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { HoverTooltip } from "kadesh/components/shared";
import { ToneIcon } from "kadesh/components/app-shell";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";
import WorkspaceSwitcher from "kadesh/components/profile/sales/workspaces/WorkspaceSwitcher";
import WorkspaceDashboard from "kadesh/components/profile/sales/workspaces/WorkspaceDashboard";
import WorkspaceMembersModal from "kadesh/components/profile/sales/workspaces/members/WorkspaceMembersModal";
import EditWorkspaceSettingsModal from "kadesh/components/profile/sales/workspaces/EditWorkspaceSettingsModal";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import AssigneeAvatar from "kadesh/components/profile/sales/workspaces/AssigneeAvatar";
import {
  SAAS_WORKSPACE_DETAIL_QUERY,
  SAAS_WORKSPACES_QUERY,
  type SaasWorkspaceDetailResponse,
  type SaasWorkspaceDetailVariables,
  type SaasWorkspacesResponse,
} from "kadesh/components/profile/sales/workspaces/queries";

function memberDisplayName(member: {
  name: string;
  lastName: string | null;
  email: string | null;
}) {
  const full = [member.name, member.lastName].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (member.email) return member.email;
  return "Miembro";
}

export interface WorkspacesTabProps {
  userId: string;
  onRequestCreateWorkspace?: () => void;
}

export default function WorkspacesTab({
  userId,
  onRequestCreateWorkspace,
}: WorkspacesTabProps) {
  const { user } = useUser();
  const { currentWorkspaceId, isWorkspaceSwitching, setCurrentWorkspaceId } =
    useWorkspaceContext();
  const [membersOpen, setMembersOpen] = useState(false);
  const [editWorkspaceOpen, setEditWorkspaceOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const didInitFromUrl = useRef(false);

  // URL → context: on first mount, if ?workspace=id is present, honour it
  useEffect(() => {
    if (didInitFromUrl.current) return;
    didInitFromUrl.current = true;
    const urlWorkspace = searchParams.get("workspace");
    if (urlWorkspace && urlWorkspace !== currentWorkspaceId) {
      setCurrentWorkspaceId(urlWorkspace);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Context → URL: keep ?workspace= in sync whenever selection changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (currentWorkspaceId) {
      params.set("workspace", currentWorkspaceId);
    } else {
      params.delete("workspace");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWorkspaceId]);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const { data: workspaceDetailData } = useQuery<
    SaasWorkspaceDetailResponse,
    SaasWorkspaceDetailVariables
  >(SAAS_WORKSPACE_DETAIL_QUERY, {
    variables: { where: { id: currentWorkspaceId ?? "" } },
    skip: !currentWorkspaceId,
    fetchPolicy: "cache-and-network",
  });

  const { data: workspacesListData, loading: workspacesListLoading } =
    useQuery<SaasWorkspacesResponse>(SAAS_WORKSPACES_QUERY, {
      fetchPolicy: "cache-and-network",
      skip: !!currentWorkspaceId,
    });

  const workspacePickerList = [...(workspacesListData?.saasWorkspaces ?? [])].sort(
    (a, b) => a.name.localeCompare(b.name, "es", { sensitivity: "base" })
  );

  const workspaceMembers =
    workspaceDetailData?.saasWorkspace?.members ?? [];

  const companyId = userData?.user?.company?.id ?? null;
  const isAdminCompany =
    user?.roles?.some((r) => r.name === Role.ADMIN_COMPANY) ?? false;
  const canCreateWorkspace = can(
    user,
    PERMISSION_KEYS.ESPACIOS_CREAR,
    () => isAdminCompany,
  );
  const canManageMembers = can(
    user,
    PERMISSION_KEYS.ESPACIOS_MIEMBROS,
    () => isAdminCompany,
  );

  const workspaceName = workspaceDetailData?.saasWorkspace?.name ?? null;
  const statusCount = workspaceDetailData?.saasWorkspace?.crmStatuses?.length ?? 0;
  const headerMeta = currentWorkspaceId
    ? [
        workspaceName ?? "Espacio de trabajo",
        workspaceDetailData
          ? `${workspaceMembers.length} ${workspaceMembers.length === 1 ? "miembro" : "miembros"}`
          : null,
        workspaceDetailData
          ? `${statusCount} ${statusCount === 1 ? "estado" : "estados"}`
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : [
        "General · Todos los registros",
        workspacesListData
          ? `${workspacePickerList.length} ${workspacePickerList.length === 1 ? "espacio" : "espacios"}`
          : null,
      ]
        .filter(Boolean)
        .join(" · ");

  const showManageActions = Boolean(currentWorkspaceId) && (canManageMembers || isAdminCompany);

  return (
    <div className="min-w-0 space-y-6">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Espacios de trabajo = gray). */}
          <ToneIcon icon={WorkIcon} tone="gray" size="page" />
          <h2 className="font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink">
            Espacios de trabajo
          </h2>
        </div>
        <p className={`${META_CLASS} mt-2.5 text-[0.7rem]`}>{headerMeta}</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-dash-muted">
          Organiza tareas, actividades, seguimientos y propuestas por equipo o cliente. El
          selector también aplica en Ventas y Calendario cuando un espacio está
          activo.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
          <WorkspaceSwitcher
            enabled
            className="w-full min-w-0 sm:w-auto"
            onRequestCreate={
              canCreateWorkspace ? onRequestCreateWorkspace : undefined
            }
          />
          {currentWorkspaceId && workspaceMembers.length > 0 && (
            <div
              className="flex items-center"
              aria-label="Miembros del espacio"
            >
              <div className="flex -space-x-2">
                {workspaceMembers.map((member) => (
                  <HoverTooltip
                    key={member.id}
                    label={memberDisplayName(member)}
                    className="first:z-0 hover:z-20 focus-within:z-20"
                  >
                    <AssigneeAvatar
                      name={member.name}
                      lastName={member.lastName}
                      size={32}
                      showNativeTitle={false}
                      imageUrl={member.profileImage?.url}
                      toneKey={member.id}
                    />
                  </HoverTooltip>
                ))}
              </div>
            </div>
          )}
        {showManageActions && (
          <div className="ml-auto flex items-center gap-2">
            {isAdminCompany || canManageMembers ? (
              <button
                type="button"
                onClick={() => setEditWorkspaceOpen(true)}
                aria-label="Editar espacio de trabajo"
                title="Editar espacio de trabajo"
                className={`${GHOST_PILL_CLASS} size-11 text-sm sm:h-11 sm:w-auto sm:px-4`}
              >
                <HugeiconsIcon icon={Settings02Icon} size={18} strokeWidth={1.8} />
                <span className="hidden sm:inline">Editar espacio de trabajo</span>
              </button>
            ) : null}
            {canManageMembers ? (
              <button
                type="button"
                onClick={() => setMembersOpen(true)}
                aria-label="Gestionar miembros"
                title="Gestionar miembros"
                className={`${GHOST_PILL_CLASS} size-11 text-sm sm:h-11 sm:w-auto sm:px-4`}
              >
                <HugeiconsIcon icon={UserMultiple02Icon} size={18} strokeWidth={1.8} />
                <span className="hidden sm:inline">Gestionar miembros</span>
              </button>
            ) : null}
          </div>
        )}
      </div>

      {!currentWorkspaceId ? (
        <div className="rounded-[20px] border border-dash-line bg-dash-surface p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 gap-3.5">
              <ToneIcon icon={DashboardSquare01Icon} tone="gray" size="page" />
              <div className="min-w-0">
                <p className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
                  Vista general activa
                </p>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-dash-muted">
                  Estás viendo todos los registros sin filtrar por espacio. Elige uno para enfocar
                  tareas, actividades, seguimientos y propuestas.
                </p>
              </div>
            </div>
            {workspacePickerList.length > 0 && (
              <span className={`${META_CLASS} shrink-0 self-start sm:pt-1.5`}>
                {workspacePickerList.length}{" "}
                {workspacePickerList.length === 1 ? "espacio" : "espacios"}
              </span>
            )}
          </div>

          {workspacesListLoading && !workspacesListData ? (
            <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando espacios">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl border border-dash-line p-3.5"
                >
                  <div className="size-10 shrink-0 rounded-xl dash-shimmer" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-32 rounded-full dash-shimmer" />
                    <div className="h-3 w-20 rounded-full dash-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : workspacePickerList.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-dash-line-strong px-6 py-10 text-center">
              <ToneIcon icon={FolderIcon} tone="gray" size="page" />
              <p className="mt-4 font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
                Aún no tienes espacios de trabajo
              </p>
              <p className="mt-1.5 max-w-sm text-sm text-dash-muted">
                Crea uno para organizar tareas, actividades, seguimientos y propuestas por equipo o
                cliente.
              </p>
              {canCreateWorkspace && onRequestCreateWorkspace && (
                <button
                  type="button"
                  onClick={onRequestCreateWorkspace}
                  className={`${ACCENT_PILL_CLASS} mt-5 h-11 pr-1 pl-[18px] text-[0.95rem]`}
                >
                  Crear espacio de trabajo
                  <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
                    <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2" role="list" aria-label="Espacios de trabajo">
              {workspacePickerList.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  role="listitem"
                  onClick={() => setCurrentWorkspaceId(w.id)}
                  className={`group flex w-full items-center gap-3 rounded-2xl border border-dash-line bg-dash-surface p-3 text-left transition-[border-color,box-shadow] duration-150 hover:border-dash-ink hover:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.35)] sm:gap-4 sm:p-3.5 ${FOCUS_RING_CLASS}`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-gray text-tint-gray-fg">
                    <HugeiconsIcon icon={FolderIcon} size={20} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-dash-ink">
                      {w.name}
                    </p>
                    <p className="mt-0.5 text-xs text-dash-muted">
                      Abrir espacio de trabajo
                    </p>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-dash-line text-dash-muted transition-[transform,background-color,color,border-color] duration-150 group-hover:translate-x-0.5 group-hover:border-dash-ink group-hover:bg-dash-ink group-hover:text-dash-on-ink">
                    <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <WorkspaceDashboard
          key={currentWorkspaceId}
          workspaceId={currentWorkspaceId}
          userId={userId}
          showSkeleton={isWorkspaceSwitching}
          canReassignAssignee={canManageMembers || isAdminCompany}
        />
      )}
      <WorkspaceMembersModal
        isOpen={membersOpen}
        onClose={() => setMembersOpen(false)}
        workspaceId={currentWorkspaceId}
        companyId={companyId}
      />

      <EditWorkspaceSettingsModal
        isOpen={editWorkspaceOpen}
        onClose={() => setEditWorkspaceOpen(false)}
        workspaceId={currentWorkspaceId}
      />
    </div>
  );
}
