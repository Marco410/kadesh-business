"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import type { SaasWorkspaceCrmStatus } from "kadesh/components/profile/sales/workspaces/queries";
import type {
  TechFollowUpTasksResponse,
  TechProposalsResponse,
  TechSalesActivitiesResponse,
  TechTasksResponse,
} from "kadesh/components/profile/sales/queries";
import AssigneeAvatar from "kadesh/components/profile/sales/workspaces/AssigneeAvatar";
import { filterByCrmStatusColumn } from "kadesh/components/profile/sales/workspaces/filter-by-crm-status";
import { setWorkspaceCrmDragData } from "kadesh/components/profile/sales/workspaces/workspace-crm-drag";
import WorkspaceColumn from "kadesh/components/profile/sales/workspaces/tabs/WorkspaceColumn";
import StatusPill from "kadesh/components/profile/sales/workspaces/tabs/StatusPill";
import CardSkeleton from "kadesh/components/profile/sales/workspaces/tabs/CardSkeleton";
import {
  CARD_BODY_CLASS,
  CARD_CLASS,
  CARD_META_CLASS,
  COLUMN_EMPTY_CLASS,
  DRAG_HANDLE_CLASS,
  FOCUS_RING_CLASS,
  crmStatusDotClass,
  crmStatusPillClass,
  itemTypeChipClass,
  type WorkspaceItemType,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

type ActivityRow = TechSalesActivitiesResponse["techSalesActivities"][number];
type TaskRow = TechFollowUpTasksResponse["techFollowUpTasks"][number];
type ProposalRow = TechProposalsResponse["techProposals"][number];
type TechTaskRow = TechTasksResponse["techTasks"][number];

export type WorkspaceCrmEntityTab = "tech" | "act" | "tasks" | "props";

export type WorkspaceCrmBoardViewTab = WorkspaceCrmEntityTab | "hidden";

function isHiddenInWorkspace(
  row: { hiddenInWorkspace?: boolean | null }
): boolean {
  return row.hiddenInWorkspace === true;
}

export interface WorkspaceCrmStatusColumnProps {
  status: SaasWorkspaceCrmStatus;
  defaultStatusColumnId: string | null;
  entityTab: WorkspaceCrmEntityTab;
  showHiddenOnly?: boolean;
  techTasks: TechTaskRow[];
  activities: ActivityRow[];
  tasks: TaskRow[];
  proposals: ProposalRow[];
  loading: boolean;
  dropHighlight: boolean;
  onColumnDragEnter: () => void;
  onColumnDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onColumnDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onBoardDragEnd: () => void;
  onEditTechTask: (t: TechTaskRow) => void;
  onEditActivity: (a: ActivityRow) => void;
  onEditTask: (t: TaskRow) => void;
  onEditProposal: (p: ProposalRow) => void;
}

export default function WorkspaceCrmStatusColumn({
  status,
  defaultStatusColumnId,
  entityTab,
  showHiddenOnly = false,
  techTasks,
  activities,
  tasks,
  proposals,
  loading,
  dropHighlight,
  onColumnDragEnter,
  onColumnDragLeave,
  onColumnDrop,
  onBoardDragEnd,
  onEditTechTask,
  onEditActivity,
  onEditTask,
  onEditProposal,
}: WorkspaceCrmStatusColumnProps) {
  const byHidden = <T extends { hiddenInWorkspace?: boolean | null }>(rows: T[]) =>
    showHiddenOnly ? rows.filter(isHiddenInWorkspace) : rows.filter((r) => !isHiddenInWorkspace(r));

  const colActivities = byHidden(
    filterByCrmStatusColumn(activities, status.id, defaultStatusColumnId)
  );
  const colTasks = byHidden(
    filterByCrmStatusColumn(tasks, status.id, defaultStatusColumnId)
  );
  const colProposals = byHidden(
    filterByCrmStatusColumn(proposals, status.id, defaultStatusColumnId)
  );
  const colTechTasks = byHidden(
    filterByCrmStatusColumn(techTasks, status.id, defaultStatusColumnId)
  );

  const hiddenInColumnCount =
    colActivities.length + colTechTasks.length + colTasks.length + colProposals.length;

  const count = showHiddenOnly
    ? hiddenInColumnCount
    : entityTab === "tech"
      ? colTechTasks.length
      : entityTab === "act"
        ? colActivities.length
        : entityTab === "tasks"
          ? colTasks.length
          : colProposals.length;

  const emptyCopy = showHiddenOnly
    ? "No hay registros ocultos en este estado."
    : entityTab === "tech"
      ? "No hay tareas en este estado."
      : entityTab === "act"
        ? "No hay actividades en este estado."
        : entityTab === "tasks"
          ? "No hay seguimientos en este estado."
          : "No hay propuestas en este estado.";

  const dropZoneClass = dropHighlight
    ? "rounded-2xl bg-dash-hover"
    : "";

  const hiddenTypeChip = showHiddenOnly;

  const renderTechTask = (tt: TechTaskRow, key: string) => (
    <BoardCard
      key={key}
      type="tech"
      showTypeChip={hiddenTypeChip}
      onDragStart={(e) => {
        setWorkspaceCrmDragData(e.dataTransfer, { entity: "tech", id: tt.id });
      }}
      onDragEnd={onBoardDragEnd}
      onOpen={() => onEditTechTask(tt)}
      title={tt.title?.trim() ?? ""}
      lead={tt.businessLead}
      meta={`${formatDateShort(tt.startDate)}${tt.dueDate ? ` · Vence ${formatDateShort(tt.dueDate)}` : ""}${tt.priority ? ` · ${tt.priority}` : ""}`}
      statusLabel={tt.statusCrm?.name ?? "Tarea"}
      statusToneClass={crmStatusPillClass(tt.statusCrm ?? status)}
      person={tt.responsible}
    />
  );

  const renderActivity = (a: ActivityRow, key: string) => (
    <BoardCard
      key={key}
      type="act"
      showTypeChip={hiddenTypeChip}
      onDragStart={(e) => {
        setWorkspaceCrmDragData(e.dataTransfer, { entity: "act", id: a.id });
      }}
      onDragEnd={onBoardDragEnd}
      onOpen={() => onEditActivity(a)}
      title={showHiddenOnly ? a.title?.trim() || a.type : a.type}
      lead={a.businessLead}
      meta={
        showHiddenOnly
          ? `${a.title?.trim() ? `${a.type} · ` : ""}${formatDateShort(a.activityDate)}${a.dueDate ? ` · Vence ${formatDateShort(a.dueDate)}` : ""}${a.priority ? ` · ${a.priority}` : ""}${a.result ? ` · ${a.result}` : ""}`
          : `${formatDateShort(a.activityDate)}${a.result ? ` · ${a.result}` : ""}`
      }
      statusLabel={a.statusCrm?.name ?? "Actividad"}
      statusToneClass={crmStatusPillClass(a.statusCrm ?? status)}
      person={a.assignedSeller}
    />
  );

  const renderFollowUp = (t: TaskRow, key: string) => (
    <BoardCard
      key={key}
      type="tasks"
      showTypeChip={hiddenTypeChip}
      onDragStart={(e) => {
        setWorkspaceCrmDragData(e.dataTransfer, { entity: "tasks", id: t.id });
      }}
      onDragEnd={onBoardDragEnd}
      onOpen={() => onEditTask(t)}
      title={(t.notes?.trim() || "Seguimiento").slice(0, 120)}
      lead={t.businessLead}
      meta={`${formatDateShort(t.scheduledDate)} · Prioridad ${t.priority}`}
      statusLabel={t.statusCrm?.name ?? t.status}
      statusToneClass={crmStatusPillClass(t.statusCrm ?? status)}
      person={t.assignedSeller}
    />
  );

  const renderProposal = (p: ProposalRow, key: string) => (
    <BoardCard
      key={key}
      type="props"
      showTypeChip={hiddenTypeChip}
      onDragStart={(e) => {
        setWorkspaceCrmDragData(e.dataTransfer, { entity: "props", id: p.id });
      }}
      onDragEnd={onBoardDragEnd}
      onOpen={() => onEditProposal(p)}
      title={p.product?.trim() || "Propuesta"}
      lead={p.businessLead}
      meta={`${formatDateShort(p.sentDate)}${p.amount != null ? ` · $${p.amount.toLocaleString("es-MX")}` : ""}`}
      statusLabel={p.statusCrm?.name ?? p.status}
      statusToneClass={crmStatusPillClass(p.statusCrm ?? status)}
      person={p.assignedSeller}
    />
  );

  return (
    <WorkspaceColumn
      title={status.name}
      count={count}
      dotClassName={crmStatusDotClass(status)}
      highlighted={dropHighlight}
    >
      {loading ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : (
        <div
          className={`flex min-h-[120px] flex-1 flex-col gap-2 transition-colors ${dropZoneClass}`}
          onDragEnter={onColumnDragEnter}
          onDragLeave={onColumnDragLeave}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
          }}
          onDrop={onColumnDrop}
        >
          {showHiddenOnly ? (
            hiddenInColumnCount === 0 ? (
              <p className={COLUMN_EMPTY_CLASS}>{emptyCopy}</p>
            ) : (
              <>
                {colTechTasks.map((tt) => renderTechTask(tt, `tech-${tt.id}`))}
                {colActivities.map((a) => renderActivity(a, `act-${a.id}`))}
                {colTasks.map((t) => renderFollowUp(t, `task-${t.id}`))}
                {colProposals.map((p) => renderProposal(p, `prop-${p.id}`))}
              </>
            )
          ) : entityTab === "tech" ? (
            colTechTasks.length === 0 ? (
              <p className={COLUMN_EMPTY_CLASS}>{emptyCopy}</p>
            ) : (
              colTechTasks.map((tt) => renderTechTask(tt, tt.id))
            )
          ) : entityTab === "act" ? (
            colActivities.length === 0 ? (
              <p className={COLUMN_EMPTY_CLASS}>{emptyCopy}</p>
            ) : (
              colActivities.map((a) => renderActivity(a, a.id))
            )
          ) : entityTab === "tasks" ? (
            colTasks.length === 0 ? (
              <p className={COLUMN_EMPTY_CLASS}>{emptyCopy}</p>
            ) : (
              colTasks.map((t) => renderFollowUp(t, t.id))
            )
          ) : colProposals.length === 0 ? (
            <p className={COLUMN_EMPTY_CLASS}>{emptyCopy}</p>
          ) : (
            colProposals.map((p) => renderProposal(p, p.id))
          )}
        </div>
      )}
    </WorkspaceColumn>
  );
}

const ITEM_TYPE_LABEL: Record<WorkspaceItemType, string> = {
  tech: "Tarea",
  act: "Actividad",
  tasks: "Seguimiento",
  props: "Propuesta",
};

interface BoardCardPerson {
  id?: string | null;
  name: string;
  lastName?: string | null;
  profileImage?: { url?: string | null } | null;
}

/** One card of the board (brand v2): drag handle, title, lead, mono meta, status and person. */
function BoardCard({
  type,
  showTypeChip,
  onDragStart,
  onDragEnd,
  onOpen,
  title,
  lead,
  meta,
  statusLabel,
  statusToneClass,
  person,
}: {
  type: WorkspaceItemType;
  showTypeChip: boolean;
  onDragStart: (e: React.DragEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
  onOpen: () => void;
  title: string;
  lead: { id: string; businessName: string } | null | undefined;
  meta: string;
  statusLabel: string;
  statusToneClass: string;
  person: BoardCardPerson | null | undefined;
}) {
  return (
    <div className={CARD_CLASS}>
      <button
        type="button"
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        className={DRAG_HANDLE_CLASS}
        aria-label="Arrastrar a otra columna"
      >
        <HugeiconsIcon icon={DragDropVerticalIcon} size={16} />
      </button>
      <button type="button" className={CARD_BODY_CLASS} onClick={onOpen}>
        {showTypeChip ? (
          <span className={`mb-1.5 ${itemTypeChipClass(type)}`}>{ITEM_TYPE_LABEL[type]}</span>
        ) : null}
        <p className="line-clamp-2 text-sm font-semibold leading-snug tracking-[-0.005em] text-dash-ink">
          {title}
        </p>
        {lead ? (
          <p className="mt-1 flex min-w-0 items-baseline gap-1.5 text-xs text-dash-soft">
            <span className="min-w-0 truncate" title={lead.businessName}>
              {lead.businessName}
            </span>
            <Link
              href={Routes.panelLead(lead.id)}
              onClick={(e) => e.stopPropagation()}
              className={`shrink-0 rounded-sm font-medium text-dash-muted underline underline-offset-2 hover:text-dash-ink ${FOCUS_RING_CLASS}`}
            >
              Abrir lead
            </Link>
          </p>
        ) : null}
        <p className={CARD_META_CLASS}>{meta}</p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <StatusPill label={statusLabel} toneClassName={statusToneClass} />
          {person ? (
            <AssigneeAvatar
              name={person.name}
              lastName={person.lastName}
              imageUrl={person.profileImage?.url}
              toneKey={person.id}
              size={26}
            />
          ) : null}
        </div>
      </button>
    </div>
  );
}
