"use client";

import { useWorkspaceTabsConfig } from "kadesh/components/profile/sales/workspaces/hooks/useWorkspaceTabsConfig";
import WorkspaceCrmBoard from "kadesh/components/profile/sales/workspaces/WorkspaceCrmBoard";

export interface WorkspaceDashboardProps {
  workspaceId: string;
  userId: string;
  showSkeleton?: boolean;
  /** Solo admin de empresa puede reasignar vendedor/responsable al editar ítems del tablero. */
  canReassignAssignee?: boolean;
}

export default function WorkspaceDashboard({
  workspaceId,
  userId,
  showSkeleton,
  canReassignAssignee = false,
}: WorkspaceDashboardProps) {
  const {
    enabledTabs,
    showTasks,
    showActivities,
    showFollowUpTasks,
    showProposals,
    crmStatuses,
    defaultCrmStatusId,
    isLoadingConfig,
  } = useWorkspaceTabsConfig(workspaceId);

  return (
    <div className="w-full">
      {enabledTabs.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-12 text-center sm:px-8 sm:py-16">
          <p className="font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
            Este workspace no tiene tabs habilitadas
          </p>
          <p className="mt-2 text-sm text-dash-muted max-w-md mx-auto">
            Al crear el espacio se desactivaron las pestañas del tablero (tareas, actividades,
            seguimientos y propuestas).
          </p>
        </div>
      ) : isLoadingConfig ? (
        <div className="flex gap-3 overflow-hidden pb-2" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-80 w-[17rem] shrink-0 dash-shimmer rounded-[20px] sm:w-[18.5rem]"
            />
          ))}
        </div>
      ) : crmStatuses.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-12 text-center sm:px-8 sm:py-16">
          <p className="font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
            No hay estados CRM en este espacio
          </p>
          <p className="mt-2 text-sm text-dash-muted max-w-md mx-auto">
            El tablero se organiza por estados del espacio (por ejemplo Por hacer, En progreso).
            Los espacios nuevos los crea el sistema automáticamente; si no ves columnas, recarga o
            contacta a soporte.
          </p>
        </div>
      ) : (
        <WorkspaceCrmBoard
          workspaceId={workspaceId}
          userId={userId}
          showSkeleton={showSkeleton}
          crmStatuses={crmStatuses}
          defaultCrmStatusId={defaultCrmStatusId}
          showTasks={showTasks}
          showActivities={showActivities}
          showFollowUpTasks={showFollowUpTasks}
          showProposals={showProposals}
          canReassignAssignee={canReassignAssignee}
        />
      )}
    </div>
  );
}
