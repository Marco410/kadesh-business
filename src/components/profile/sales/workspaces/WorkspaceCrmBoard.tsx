"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useMutation, useQuery } from "@apollo/client";
import type { InternalRefetchQueriesInclude } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import {
  TECH_FOLLOW_UP_TASKS_QUERY,
  TECH_PROPOSALS_QUERY,
  TECH_SALES_ACTIVITIES_QUERY,
  TECH_TASKS_QUERY,
  UPDATE_TECH_FOLLOW_UP_TASK_MUTATION,
  UPDATE_TECH_PROPOSAL_MUTATION,
  UPDATE_TECH_SALES_ACTIVITY_MUTATION,
  UPDATE_TECH_TASK_MUTATION,
  type TechFollowUpTasksResponse,
  type TechFollowUpTasksVariables,
  type TechProposalsResponse,
  type TechProposalsVariables,
  type TechSalesActivitiesResponse,
  type TechSalesActivitiesVariables,
  type TechTasksResponse,
  type TechTasksVariables,
  type UpdateTechFollowUpTaskMutation,
  type UpdateTechFollowUpTaskVariables,
  type UpdateTechProposalMutation,
  type UpdateTechProposalVariables,
  type UpdateTechSalesActivityMutation,
  type UpdateTechSalesActivityVariables,
  type UpdateTechTaskMutation,
  type UpdateTechTaskVariables,
} from "kadesh/components/profile/sales/queries";
import type { SaasWorkspaceCrmStatus } from "kadesh/components/profile/sales/workspaces/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { readWorkspaceCrmDragPayload } from "kadesh/components/profile/sales/workspaces/workspace-crm-drag";
import WorkspaceCrmStatusColumn, {
  type WorkspaceCrmBoardViewTab,
  type WorkspaceCrmEntityTab,
} from "kadesh/components/profile/sales/workspaces/tabs/WorkspaceCrmStatusColumn";
import CreateWorkspaceActivityModal from "kadesh/components/profile/sales/workspaces/tabs/modals/CreateWorkspaceActivityModal";
import CreateWorkspaceFollowUpModal from "kadesh/components/profile/sales/workspaces/tabs/modals/CreateWorkspaceFollowUpModal";
import CreateWorkspaceProposalModal from "kadesh/components/profile/sales/workspaces/tabs/modals/CreateWorkspaceProposalModal";
import CreateWorkspaceTechTaskModal from "kadesh/components/profile/sales/workspaces/tabs/modals/CreateWorkspaceTechTaskModal";
import EditWorkspaceActivityModal from "kadesh/components/profile/sales/workspaces/tabs/modals/EditWorkspaceActivityModal";
import EditWorkspaceFollowUpModal from "kadesh/components/profile/sales/workspaces/tabs/modals/EditWorkspaceFollowUpModal";
import EditWorkspaceProposalModal from "kadesh/components/profile/sales/workspaces/tabs/modals/EditWorkspaceProposalModal";
import EditWorkspaceTechTaskModal from "kadesh/components/profile/sales/workspaces/tabs/modals/EditWorkspaceTechTaskModal";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  SEGMENTED_SHELL_CLASS,
  itemTypeDotClass,
  segmentedButtonClass,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

type ActivityRow = TechSalesActivitiesResponse["techSalesActivities"][number];
type TaskRow = TechFollowUpTasksResponse["techFollowUpTasks"][number];
type ProposalRow = TechProposalsResponse["techProposals"][number];
type TechTaskRow = TechTasksResponse["techTasks"][number];

export interface WorkspaceCrmBoardProps {
  workspaceId: string;
  userId: string;
  showSkeleton?: boolean;
  crmStatuses: SaasWorkspaceCrmStatus[];
  defaultCrmStatusId: string | null;
  showTasks: boolean;
  showActivities: boolean;
  showFollowUpTasks: boolean;
  showProposals: boolean;
  canReassignAssignee?: boolean;
}

export default function WorkspaceCrmBoard({
  workspaceId,
  userId,
  showSkeleton,
  crmStatuses,
  defaultCrmStatusId,
  showTasks,
  showActivities,
  showFollowUpTasks,
  showProposals,
  canReassignAssignee = false,
}: WorkspaceCrmBoardProps) {
  const mainEntityTabOptions = useMemo((): { key: WorkspaceCrmEntityTab; title: string }[] => {
    const o: { key: WorkspaceCrmEntityTab; title: string }[] = [];
    if (showTasks) o.push({ key: "tech", title: "Tareas" });
    if (showActivities) o.push({ key: "act", title: "Actividades" });
    if (showFollowUpTasks) o.push({ key: "tasks", title: "Seguimientos" });
    if (showProposals) o.push({ key: "props", title: "Propuestas" });
    return o;
  }, [showTasks, showActivities, showFollowUpTasks, showProposals]);

  const validBoardTabKeys = useMemo((): WorkspaceCrmBoardViewTab[] => {
    const keys: WorkspaceCrmBoardViewTab[] = mainEntityTabOptions.map((e) => e.key);
    if (keys.length > 0) keys.push("hidden");
    return keys;
  }, [mainEntityTabOptions]);

  const [boardViewTab, setBoardViewTab] = useState<WorkspaceCrmBoardViewTab>(() => {
    if (showTasks) return "tech";
    if (showActivities) return "act";
    if (showFollowUpTasks) return "tasks";
    return "props";
  });

  useApplyOnKeyChange(
    `${workspaceId ?? ""}\0${validBoardTabKeys.join(",")}`,
    () => {
      if (validBoardTabKeys.length === 0) return;
      if (!validBoardTabKeys.includes(boardViewTab)) {
        setBoardViewTab(validBoardTabKeys[0]!);
      }
    },
  );

  const [openTechTask, setOpenTechTask] = useState(false);
  const [openActivity, setOpenActivity] = useState(false);
  const [openFollowUp, setOpenFollowUp] = useState(false);
  const [openProposal, setOpenProposal] = useState(false);

  const [editTechTask, setEditTechTask] = useState<TechTaskRow | null>(null);
  const [editActivity, setEditActivity] = useState<ActivityRow | null>(null);
  const [editTask, setEditTask] = useState<TaskRow | null>(null);
  const [editProposal, setEditProposal] = useState<ProposalRow | null>(null);
  const [dropTargetColumnId, setDropTargetColumnId] = useState<string | null>(null);

  const activitiesWhere: TechSalesActivitiesVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );
  const tasksWhere: TechFollowUpTasksVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );
  const proposalsWhere: TechProposalsVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );
  const techTasksWhere: TechTasksVariables["where"] = mergeWorkspaceFilter({}, workspaceId);

  const techQ = useQuery<TechTasksResponse, TechTasksVariables>(TECH_TASKS_QUERY, {
    variables: { where: techTasksWhere },
    skip: !workspaceId || !showTasks,
    fetchPolicy: "cache-and-network",
  });

  const actQ = useQuery<TechSalesActivitiesResponse, TechSalesActivitiesVariables>(
    TECH_SALES_ACTIVITIES_QUERY,
    {
      variables: { where: activitiesWhere },
      skip: !workspaceId || !showActivities,
      fetchPolicy: "cache-and-network",
    }
  );

  const taskQ = useQuery<TechFollowUpTasksResponse, TechFollowUpTasksVariables>(
    TECH_FOLLOW_UP_TASKS_QUERY,
    {
      variables: { where: tasksWhere },
      skip: !workspaceId || !showFollowUpTasks,
      fetchPolicy: "cache-and-network",
    }
  );

  const propQ = useQuery<TechProposalsResponse, TechProposalsVariables>(
    TECH_PROPOSALS_QUERY,
    {
      variables: { where: proposalsWhere },
      skip: !workspaceId || !showProposals,
      fetchPolicy: "cache-and-network",
    }
  );

  const { registerWorkspaceBoardRefetch } = useWorkspaceContext();

  const boardQueriesRef = useRef({
    showTasks,
    showActivities,
    showFollowUpTasks,
    showProposals,
    techQ,
    actQ,
    taskQ,
    propQ,
  });
  useLayoutEffect(() => {
    boardQueriesRef.current = {
      showTasks,
      showActivities,
      showFollowUpTasks,
      showProposals,
      techQ,
      actQ,
      taskQ,
      propQ,
    };
  }, [
    showTasks,
    showActivities,
    showFollowUpTasks,
    showProposals,
    techQ,
    actQ,
    taskQ,
    propQ,
  ]);

  useEffect(() => {
    const run = async () => {
      const q = boardQueriesRef.current;
      await Promise.all([
        q.showTasks ? q.techQ.refetch() : Promise.resolve(),
        q.showActivities ? q.actQ.refetch() : Promise.resolve(),
        q.showFollowUpTasks ? q.taskQ.refetch() : Promise.resolve(),
        q.showProposals ? q.propQ.refetch() : Promise.resolve(),
      ]);
    };
    registerWorkspaceBoardRefetch(run);
    return () => {
      registerWorkspaceBoardRefetch(null);
    };
  }, [registerWorkspaceBoardRefetch]);

  const techTasks = techQ.data?.techTasks ?? [];
  const activities = actQ.data?.techSalesActivities ?? [];
  const tasks = taskQ.data?.techFollowUpTasks ?? [];
  const proposals = propQ.data?.techProposals ?? [];

  const boardRefetches = useMemo((): InternalRefetchQueriesInclude => {
    const q: InternalRefetchQueriesInclude = [];
    if (showTasks) {
      q.push({
        query: TECH_TASKS_QUERY,
        variables: { where: mergeWorkspaceFilter({}, workspaceId) },
      });
    }
    if (showActivities) {
      q.push({
        query: TECH_SALES_ACTIVITIES_QUERY,
        variables: { where: mergeWorkspaceFilter({}, workspaceId) },
      });
    }
    if (showFollowUpTasks) {
      q.push({
        query: TECH_FOLLOW_UP_TASKS_QUERY,
        variables: { where: mergeWorkspaceFilter({}, workspaceId) },
      });
    }
    if (showProposals) {
      q.push({
        query: TECH_PROPOSALS_QUERY,
        variables: { where: mergeWorkspaceFilter({}, workspaceId) },
      });
    }
    return q;
  }, [workspaceId, showTasks, showActivities, showFollowUpTasks, showProposals]);

  const [updateActivity] = useMutation<
    UpdateTechSalesActivityMutation,
    UpdateTechSalesActivityVariables
  >(UPDATE_TECH_SALES_ACTIVITY_MUTATION, {
    refetchQueries: boardRefetches,
    awaitRefetchQueries: true,
  });

  const [updateTask] = useMutation<
    UpdateTechFollowUpTaskMutation,
    UpdateTechFollowUpTaskVariables
  >(UPDATE_TECH_FOLLOW_UP_TASK_MUTATION, {
    refetchQueries: boardRefetches,
    awaitRefetchQueries: true,
  });

  const [updateProposal] = useMutation<
    UpdateTechProposalMutation,
    UpdateTechProposalVariables
  >(UPDATE_TECH_PROPOSAL_MUTATION, {
    refetchQueries: boardRefetches,
    awaitRefetchQueries: true,
  });

  const [updateTechTask] = useMutation<UpdateTechTaskMutation, UpdateTechTaskVariables>(
    UPDATE_TECH_TASK_MUTATION,
    {
      refetchQueries: boardRefetches,
      awaitRefetchQueries: true,
    }
  );

  const handleDropToColumn = useCallback(
    async (columnStatusId: string, e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDropTargetColumnId(null);
      const payload = readWorkspaceCrmDragPayload(e.dataTransfer);
      if (!payload) return;
      if (boardViewTab !== "hidden") {
        if (payload.entity !== boardViewTab) return;
      } else {
        if (
          (payload.entity === "tech" && !showTasks) ||
          (payload.entity === "act" && !showActivities) ||
          (payload.entity === "tasks" && !showFollowUpTasks) ||
          (payload.entity === "props" && !showProposals)
        ) {
          return;
        }
      }

      const item =
        payload.entity === "tech"
          ? techTasks.find((x) => x.id === payload.id)
          : payload.entity === "act"
            ? activities.find((x) => x.id === payload.id)
            : payload.entity === "tasks"
              ? tasks.find((x) => x.id === payload.id)
              : proposals.find((x) => x.id === payload.id);
      if (!item) return;

      const effectiveStatusId =
        "statusCrm" in item && item.statusCrm?.id
          ? item.statusCrm.id
          : defaultCrmStatusId ?? null;
      if (effectiveStatusId === columnStatusId) return;

      const data = { statusCrm: { connect: { id: columnStatusId } } };
      try {
        if (payload.entity === "tech") {
          await updateTechTask({ variables: { where: { id: item.id }, data } });
        } else if (payload.entity === "act") {
          await updateActivity({ variables: { where: { id: item.id }, data } });
        } else if (payload.entity === "tasks") {
          await updateTask({ variables: { where: { id: item.id }, data } });
        } else {
          await updateProposal({ variables: { where: { id: item.id }, data } });
        }
      } catch (err) {
        sileo.error({
          title:
            friendlyErrorText(err, "No se pudo actualizar el estado CRM"),
        });
      }
    },
    [
      boardViewTab,
      showTasks,
      showActivities,
      showFollowUpTasks,
      showProposals,
      techTasks,
      activities,
      tasks,
      proposals,
      defaultCrmStatusId,
      updateTechTask,
      updateActivity,
      updateTask,
      updateProposal,
    ]
  );

  const loadingTechTasks = showSkeleton || (showTasks && techQ.loading && !techQ.data);
  const loadingActivities =
    showSkeleton || (showActivities && actQ.loading && !actQ.data);
  const loadingTasks =
    showSkeleton || (showFollowUpTasks && taskQ.loading && !taskQ.data);
  const loadingProposals =
    showSkeleton || (showProposals && propQ.loading && !propQ.data);
  const columnLoading =
    boardViewTab === "hidden"
      ? showSkeleton ||
        (showTasks && techQ.loading && !techQ.data) ||
        (showActivities && actQ.loading && !actQ.data) ||
        (showFollowUpTasks && taskQ.loading && !taskQ.data) ||
        (showProposals && propQ.loading && !propQ.data)
      : boardViewTab === "tech"
        ? loadingTechTasks
        : boardViewTab === "act"
          ? loadingActivities
          : boardViewTab === "tasks"
            ? loadingTasks
            : loadingProposals;

  // The one strong-orange action of the board: add an item of the selected type.
  const addAction =
    boardViewTab === "tech" && showTasks
      ? { label: "Agregar tarea", open: () => setOpenTechTask(true) }
      : boardViewTab === "act" && showActivities
        ? { label: "Agregar actividad", open: () => setOpenActivity(true) }
        : boardViewTab === "tasks" && showFollowUpTasks
          ? { label: "Agregar seguimiento", open: () => setOpenFollowUp(true) }
          : boardViewTab === "props" && showProposals
            ? { label: "Agregar propuesta", open: () => setOpenProposal(true) }
            : null;

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0 max-w-full">
          {mainEntityTabOptions.length > 0 ? (
            <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Qué ver en el tablero"
                className={SEGMENTED_SHELL_CLASS}
              >
                {mainEntityTabOptions.map((opt) => {
                  const selected = boardViewTab === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setBoardViewTab(opt.key)}
                      className={segmentedButtonClass(selected)}
                    >
                      <span aria-hidden="true" className={itemTypeDotClass(opt.key)} />
                      {opt.title}
                    </button>
                  );
                })}
              </div>
              <div
                role="tablist"
                aria-label="Registros ocultos en el workspace"
                className={SEGMENTED_SHELL_CLASS}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={boardViewTab === "hidden"}
                  onClick={() => setBoardViewTab("hidden")}
                  className={segmentedButtonClass(boardViewTab === "hidden")}
                >
                  <HugeiconsIcon icon={ViewOffSlashIcon} size={15} strokeWidth={1.8} aria-hidden />
                  Ocultos
                </button>
              </div>
            </div>
          ) : null}
        </div>
        {addAction ? (
          <button
            type="button"
            onClick={addAction.open}
            className={`${ACCENT_PILL_CLASS} h-11 self-start pr-1 pl-[18px] text-[0.95rem] sm:self-auto`}
          >
            {addAction.label}
            <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
              <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
            </span>
          </button>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Tablero por estado"
        className="-mx-1 flex items-start gap-3 overflow-x-auto overscroll-x-contain px-1 pb-3 [scrollbar-gutter:stable]"
      >
        {crmStatuses.map((status) => (
          <WorkspaceCrmStatusColumn
            key={status.id}
            status={status}
            defaultStatusColumnId={defaultCrmStatusId}
            entityTab={boardViewTab === "hidden" ? "act" : boardViewTab}
            showHiddenOnly={boardViewTab === "hidden"}
            techTasks={techTasks}
            activities={activities}
            tasks={tasks}
            proposals={proposals}
            loading={columnLoading}
            dropHighlight={dropTargetColumnId === status.id}
            onColumnDragEnter={() => setDropTargetColumnId(status.id)}
            onColumnDragLeave={(ev) => {
              const rel = ev.relatedTarget as Node | null;
              if (rel && ev.currentTarget.contains(rel)) return;
              setDropTargetColumnId((cur) => (cur === status.id ? null : cur));
            }}
            onColumnDrop={(ev) => {
              void handleDropToColumn(status.id, ev);
            }}
            onBoardDragEnd={() => setDropTargetColumnId(null)}
            onEditTechTask={setEditTechTask}
            onEditActivity={setEditActivity}
            onEditTask={setEditTask}
            onEditProposal={setEditProposal}
          />
        ))}
      </div>

      {showTasks && (
        <CreateWorkspaceTechTaskModal
          isOpen={openTechTask}
          onClose={() => setOpenTechTask(false)}
          workspaceId={workspaceId}
          userId={userId}
          defaultStatusCrmId={defaultCrmStatusId}
        />
      )}
      {showActivities && (
        <CreateWorkspaceActivityModal
          isOpen={openActivity}
          onClose={() => setOpenActivity(false)}
          workspaceId={workspaceId}
          userId={userId}
          defaultStatusCrmId={defaultCrmStatusId}
        />
      )}
      {showFollowUpTasks && (
        <CreateWorkspaceFollowUpModal
          isOpen={openFollowUp}
          onClose={() => setOpenFollowUp(false)}
          workspaceId={workspaceId}
          userId={userId}
          defaultStatusCrmId={defaultCrmStatusId}
        />
      )}
      {showProposals && (
        <CreateWorkspaceProposalModal
          isOpen={openProposal}
          onClose={() => setOpenProposal(false)}
          workspaceId={workspaceId}
          userId={userId}
          defaultStatusCrmId={defaultCrmStatusId}
        />
      )}

      {showTasks && (
        <EditWorkspaceTechTaskModal
          isOpen={editTechTask != null}
          onClose={() => setEditTechTask(null)}
          workspaceId={workspaceId}
          task={editTechTask}
          crmStatuses={crmStatuses}
          defaultCrmStatusId={defaultCrmStatusId}
          canReassignAssignee={canReassignAssignee}
        />
      )}
      {showActivities && (
        <EditWorkspaceActivityModal
          isOpen={editActivity != null}
          onClose={() => setEditActivity(null)}
          workspaceId={workspaceId}
          activity={editActivity}
          crmStatuses={crmStatuses}
          defaultCrmStatusId={defaultCrmStatusId}
          canReassignAssignee={canReassignAssignee}
        />
      )}
      {showFollowUpTasks && (
        <EditWorkspaceFollowUpModal
          isOpen={editTask != null}
          onClose={() => setEditTask(null)}
          workspaceId={workspaceId}
          task={editTask}
          crmStatuses={crmStatuses}
          defaultCrmStatusId={defaultCrmStatusId}
          canReassignAssignee={canReassignAssignee}
        />
      )}
      {showProposals && (
        <EditWorkspaceProposalModal
          isOpen={editProposal != null}
          onClose={() => setEditProposal(null)}
          workspaceId={workspaceId}
          proposal={editProposal}
          crmStatuses={crmStatuses}
          defaultCrmStatusId={defaultCrmStatusId}
          canReassignAssignee={canReassignAssignee}
        />
      )}
    </>
  );
}
