"use client";

import { useQuery } from "@apollo/client";
import { Folder01Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { LABEL_CLASS } from "../../../clientsStyles";
import {
  AdminAvatar,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  formatPersonName,
  surfaceClass,
} from "../../../../ui";
import {
  ADMIN_COMPANY_WORKSPACES_QUERY,
  type AdminCompanyWorkspacesResponse,
} from "../../../crm-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

/** Espacios de trabajo de la empresa: quién está en cada uno, sus columnas y cuánto tienen. */
export default function WorkspacesView({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminCompanyWorkspacesResponse>(
    ADMIN_COMPANY_WORKSPACES_QUERY,
    {
      variables: { where: { company: { id: { equals: companyId } } } },
      fetchPolicy: "cache-and-network",
    },
  );
  const workspaces = data?.saasWorkspaces ?? [];

  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />;
  if (loading && !data) return <AdminLoadingRows rows={3} />;
  if (workspaces.length === 0) {
    return (
      <AdminEmptyState
        title="Sin espacios de trabajo"
        description="Cada empresa nace con el espacio “Ventas”; si no aparece, se borró."
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {workspaces.map((ws) => {
        const columns = ws.crmStatuses.filter((s) => !s.isArchived);
        return (
          <li key={ws.id} className={cn(surfaceClass, "p-5 md:p-6")}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex min-w-0 items-center gap-2.5 font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
                <ToneIcon icon={Folder01Icon} tone="blue" />
                <span className="min-w-0 truncate">{ws.name}</span>
              </h3>
              <p className="shrink-0 text-xs text-dash-faint">
                {ws.members.length} miembro{ws.members.length === 1 ? "" : "s"}
              </p>
            </div>
            {ws.members.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {ws.members.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center gap-1.5 rounded-full border border-dash-line py-0.5 pl-0.5 pr-2.5 text-xs text-dash-ink"
                  >
                    <AdminAvatar name={m.name} lastName={m.lastName} size={22} />
                    {formatPersonName(m.name, m.lastName)}
                  </li>
                ))}
              </ul>
            ) : null}
            <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-[14px] border border-dash-line text-sm sm:grid-cols-4">
              {[
                { label: "Actividades", value: ws.salesActivitiesCount, on: ws.showActivities },
                { label: "Seguimientos", value: ws.followUpTasksCount, on: ws.showFollowUpTasks },
                { label: "Propuestas", value: ws.proposalsCount, on: ws.showProposals },
                { label: "Tareas", value: ws.tasksCount, on: ws.showTasks },
              ].map((item) => (
                <div key={item.label} className="-mb-px -mr-px border-b border-r border-dash-line px-3.5 py-3">
                  <dt className={LABEL_CLASS}>
                    {item.label}
                    {item.on === false ? " (oculto)" : ""}
                  </dt>
                  <dd className="mt-1 font-k-display text-xl font-bold tabular-nums tracking-[-0.03em] text-dash-ink">
                    {item.value ?? 0}
                  </dd>
                </div>
              ))}
            </dl>
            {columns.length ? (
              <div className="mt-4">
                <p className={LABEL_CLASS}>Columnas del tablero</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {columns.map((col) => (
                    <li
                      key={col.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dash-line px-2.5 py-0.5 text-xs text-dash-soft"
                    >
                      <span
                        aria-hidden
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: col.color || "#9e9e9e" }}
                      />
                      {col.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
