"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useMutation } from "@apollo/client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  USER_VENDEDOR_DETAIL_QUERY,
  vendedorDetailVariables,
  type UserVendedorDetailVariables,
  type UserVendedorDetailResponse,
} from "./queries";
import {
  UPDATE_TECH_PROPOSAL_MUTATION,
  type UpdateTechProposalVariables,
  type UpdateTechProposalMutation,
  UPDATE_TECH_BUSINESS_LEAD_MUTATION,
  type UpdateTechBusinessLeadVariables,
  type UpdateTechBusinessLeadMutation,
} from "kadesh/components/profile/sales/queries";
import {
  PLAN_FEATURE_KEYS,
  PROPOSAL_STATUS,
  Role,
} from "kadesh/constants/constans";
import { formatDateShort } from "kadesh/utils/format-date";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  Mail01Icon,
  CallIcon,
  Cancel01Icon,
  Chart01Icon,
  Calendar03Icon,
  FileAttachmentIcon,
  Task01Icon,
  UserRemove01Icon,
  ArrowRight01Icon,
  CheckmarkBadge01Icon,
  PercentCircleIcon,
} from "@hugeicons/core-free-icons";
import { hasPlanFeature } from "../helpers/plan-features";
import { useSubscription } from "../SubscriptionContext";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { Routes } from "kadesh/core/routes";
import { DashAvatar, ToneIcon } from "kadesh/components/app-shell";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { PipelineStatusDot } from "kadesh/components/profile/sales/PipelineStatusDot";
import { cn } from "kadesh/utils/cn";
import {
  CHECKBOX_CLASS,
  CONTACT_ACTION_CLASS,
  CONTACT_EMPTY_CLASS,
  DETAIL_LIST_CARD_CLASS,
  DETAIL_LIST_CLASS,
  DETAIL_META_CLASS,
  DETAIL_PANEL_CLASS,
  DETAIL_POSITION_CLASS,
  DETAIL_SECTION_CLASS,
  DETAIL_SECTION_TITLE_CLASS,
  EMPTY_BLOCK_CLASS,
  FOCUS_RING_CLASS,
  INK_LINK_CLASS,
  META_CHIP_CLASS,
  META_CLASS,
  METRIC_TONE,
  MODAL_CLOSE_CLASS,
  MODAL_TITLE_CLASS,
  SECTION_TONE,
  SEE_ALL_CLASS,
  SEGMENTED_SHELL_CLASS,
  SPINNER_CLASS,
  STAT_LABEL_CLASS,
  STAT_VALUE_CLASS,
  TONE_BADGE_CLASS,
  UNASSIGN_BUTTON_CLASS,
  segmentedButtonClass,
} from "./vendedoresStyles";

interface VendedorDetailModalProps {
  vendedorId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

type DetailTab = "resumen" | "clientes" | "actividad" | "propuestas" | "seguimientos";

function formatName(
  name: string,
  lastName: string | null,
  secondLastName: string | null,
): string {
  return [name, lastName, secondLastName].filter(Boolean).join(" ");
}

function EmptyBlock({ message }: { message: string }) {
  return <div className={EMPTY_BLOCK_CLASS}>{message}</div>;
}

function MetaChip({ children }: { children: React.ReactNode }) {
  return <span className={META_CHIP_CLASS}>{children}</span>;
}

export default function VendedorDetailModal({
  vendedorId,
  isOpen,
  onClose,
}: VendedorDetailModalProps) {
  const { user: currentUser } = useUser();
  const { subscription } = useSubscription();
  const [activeTab, setActiveTab] = useState<DetailTab>("resumen");

  const { data, loading } = useQuery<
    UserVendedorDetailResponse,
    UserVendedorDetailVariables
  >(USER_VENDEDOR_DETAIL_QUERY, {
    variables: vendedorDetailVariables(vendedorId ?? ""),
    skip: !isOpen || !vendedorId,
  });

  const [updateProposal] = useMutation<
    UpdateTechProposalMutation,
    UpdateTechProposalVariables
  >(UPDATE_TECH_PROPOSAL_MUTATION, {
    refetchQueries: [
      {
        query: USER_VENDEDOR_DETAIL_QUERY,
        variables: vendedorDetailVariables(vendedorId ?? ""),
      },
    ],
  });

  const refetchVendedorDetail = {
    query: USER_VENDEDOR_DETAIL_QUERY,
    variables: vendedorDetailVariables(vendedorId ?? ""),
  } as const;

  const [updateTechBusinessLead] = useMutation<
    UpdateTechBusinessLeadMutation,
    UpdateTechBusinessLeadVariables
  >(UPDATE_TECH_BUSINESS_LEAD_MUTATION, {
    awaitRefetchQueries: true,
    refetchQueries: [refetchVendedorDetail],
  });

  const isAdminCompany =
    currentUser?.roles?.some((r) => r.name === Role.ADMIN_COMPANY) ?? false;
  const canAssignLeads =
    can(currentUser, PERMISSION_KEYS.VENDEDORES_EDITAR, () => isAdminCompany) &&
    can(currentUser, PERMISSION_KEYS.CLIENTES_ASIGNAR, () => isAdminCompany);
  const canUnassign =
    hasPlanFeature(
      subscription?.planFeatures,
      PLAN_FEATURE_KEYS.ASSIGN_SALES_PERSON,
    ) && canAssignLeads;

  const [updatingProposalId, setUpdatingProposalId] = useState<string | null>(
    null,
  );
  const [unassigningLeadId, setUnassigningLeadId] = useState<string | null>(
    null,
  );

  // Each time the modal opens (or shows another seller) it starts on "Resumen".
  // Adjusted during render instead of in an effect, so there is no extra render.
  const tabResetKey = `${isOpen}:${vendedorId ?? ""}`;
  const [prevTabResetKey, setPrevTabResetKey] = useState(tabResetKey);
  if (tabResetKey !== prevTabResetKey) {
    setPrevTabResetKey(tabResetKey);
    if (isOpen) setActiveTab("resumen");
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Desasignar solo quita al vendedor del lead: el estatus es de la empresa y no se borra.
  const handleUnassignLead = async (leadId: string) => {
    if (!vendedorId) return;
    setUnassigningLeadId(leadId);
    try {
      await updateTechBusinessLead({
        variables: {
          where: { id: leadId },
          data: { salesPerson: { disconnect: [{ id: vendedorId }] } },
        },
      });
    } finally {
      setUnassigningLeadId(null);
    }
  };

  const handleApprovedChange = async (proposalId: string, approved: boolean) => {
    setUpdatingProposalId(proposalId);
    try {
      await updateProposal({
        variables: {
          where: { id: proposalId },
          data: { approved },
        },
      });
    } finally {
      setUpdatingProposalId(null);
    }
  };

  const handlePaidChange = async (proposalId: string, paid: boolean) => {
    setUpdatingProposalId(proposalId);
    try {
      await updateProposal({
        variables: {
          where: { id: proposalId },
          data: { paid },
        },
      });
    } finally {
      setUpdatingProposalId(null);
    }
  };

  const user = data?.user ?? null;

  const counts = useMemo(
    () => ({
      clientes: user?.businessLeadsAssigned.length ?? 0,
      actividad: user?.salesActivities.length ?? 0,
      propuestas: user?.proposals.length ?? 0,
      seguimientos: user?.followUpTasks.length ?? 0,
    }),
    [user],
  );

  const tabs: Array<{ id: DetailTab; label: string; count?: number }> = [
    { id: "resumen", label: "Resumen" },
    { id: "clientes", label: "Clientes", count: counts.clientes },
    { id: "actividad", label: "Actividad", count: counts.actividad },
    { id: "propuestas", label: "Propuestas", count: counts.propuestas },
    { id: "seguimientos", label: "Seguimientos", count: counts.seguimientos },
  ];

  const recentActivities = useMemo(() => {
    if (!user) return [];
    return [...user.salesActivities]
      .sort(
        (a, b) =>
          new Date(b.activityDate).getTime() - new Date(a.activityDate).getTime(),
      )
      .slice(0, 3);
  }, [user]);

  const upcomingFollowUps = useMemo(() => {
    if (!user) return [];
    return [...user.followUpTasks]
      .sort(
        (a, b) =>
          new Date(a.scheduledDate).getTime() -
          new Date(b.scheduledDate).getTime(),
      )
      .slice(0, 3);
  }, [user]);

  const statCells = [
    {
      id: "clientes" as const,
      label: "Clientes",
      value: counts.clientes,
      icon: Chart01Icon,
      tone: METRIC_TONE.leads,
    },
    {
      id: "actividad" as const,
      label: "Actividad",
      value: counts.actividad,
      icon: Calendar03Icon,
      tone: METRIC_TONE.activities,
    },
    {
      id: "propuestas" as const,
      label: "Propuestas",
      value: counts.propuestas,
      icon: FileAttachmentIcon,
      tone: METRIC_TONE.proposals,
    },
    {
      id: "seguimientos" as const,
      label: "Seguimientos",
      value: counts.seguimientos,
      icon: Task01Icon,
      tone: METRIC_TONE.followUps,
    },
  ];

  const fullName = user
    ? formatName(user.name, user.lastName, user.secondLastName)
    : "";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            data-body-scroll-lock
            key="vendedor-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/45"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key="vendedor-detail-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vendedor-detail-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
            className={DETAIL_POSITION_CLASS}
          >
            <div
              className={DETAIL_PANEL_CLASS}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="shrink-0 border-b border-dash-line">
                <div className="flex items-start gap-3 px-5 pt-5 pb-4 sm:px-6">
                  {loading || !user ? (
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-dash-surface-2 text-dash-muted">
                      <HugeiconsIcon icon={UserIcon} size={18} />
                    </span>
                  ) : (
                    // Same tone the seller has on the card and on every other screen.
                    <DashAvatar name={fullName || "?"} size="md" tone="person" toneKey={user.id} />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3
                          id="vendedor-detail-title"
                          className={cn(MODAL_TITLE_CLASS, "truncate")}
                        >
                          {loading
                            ? "Cargando…"
                            : user
                              ? fullName
                              : "Vendedor"}
                        </h3>
                        {user?.company?.name && (
                          <p className={cn(META_CLASS, "mt-1 truncate")}>
                            {user.company.name}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        className={cn(MODAL_CLOSE_CLASS, "-mt-1 -mr-1 size-11")}
                        aria-label="Cerrar"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={20} />
                      </button>
                    </div>
                    {user && (user.salesPersonVerified || user.salesComission != null) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {user.salesPersonVerified && (
                          <span className={cn(TONE_BADGE_CLASS, TONE_TILE_CLASS.green)}>
                            <HugeiconsIcon icon={CheckmarkBadge01Icon} size={13} strokeWidth={2} />
                            Verificado
                          </span>
                        )}
                        {user.salesComission != null && (
                          <span className={cn(TONE_BADGE_CLASS, TONE_TILE_CLASS[METRIC_TONE.commission])}>
                            <HugeiconsIcon icon={PercentCircleIcon} size={13} strokeWidth={2} />
                            {user.salesComission}% comisión
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tabs: ink segmented pills (same control as Espacios de trabajo). */}
                <div className="px-4 pb-3 sm:px-5">
                  <div
                    role="tablist"
                    aria-label="Secciones del vendedor"
                    className={cn(SEGMENTED_SHELL_CLASS, "w-full sm:w-auto")}
                  >
                    {tabs.map((tab) => {
                      const selected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setActiveTab(tab.id)}
                          className={segmentedButtonClass(selected)}
                        >
                          {tab.label}
                          {tab.count != null && (
                            <span
                              className={cn(
                                "font-k-mono text-[0.7rem] tabular-nums",
                                selected ? "opacity-75" : "text-dash-faint",
                              )}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-dash-surface-2 px-4 py-4 sm:px-5 sm:py-5">
                {loading ? (
                  <div className="space-y-3 py-1" aria-busy="true">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-16 dash-shimmer rounded-2xl"
                      />
                    ))}
                  </div>
                ) : !user ? (
                  <EmptyBlock message="No se encontró el vendedor." />
                ) : (
                  <>
                    {activeTab === "resumen" && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface sm:grid-cols-4">
                          {statCells.map((stat, index) => (
                            <button
                              key={stat.id}
                              type="button"
                              onClick={() => setActiveTab(stat.id)}
                              className={cn(
                                "min-w-0 px-3.5 py-3.5 text-left transition-colors hover:bg-dash-hover",
                                FOCUS_RING_CLASS,
                                // Dividers: 2×2 on phones, one row from sm.
                                index % 2 === 0 && "border-r border-dash-line",
                                index < 2 && "border-b border-dash-line sm:border-b-0",
                                index === 1 && "sm:border-r",
                              )}
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                <ToneIcon icon={stat.icon} tone={stat.tone} />
                                <span className={STAT_LABEL_CLASS}>{stat.label}</span>
                              </span>
                              <span className={cn(STAT_VALUE_CLASS, "mt-2 block")}>
                                {stat.value}
                              </span>
                            </button>
                          ))}
                        </div>

                        <section className={DETAIL_SECTION_CLASS}>
                          <h4 className={DETAIL_SECTION_TITLE_CLASS}>
                            <ToneIcon icon={UserIcon} tone={SECTION_TONE} size="card" />
                            Contacto
                          </h4>
                          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                            {user.email ? (
                              <a
                                href={`mailto:${user.email}`}
                                className={CONTACT_ACTION_CLASS}
                              >
                                <HugeiconsIcon icon={Mail01Icon} size={17} className="shrink-0" />
                                <span className="truncate">{user.email}</span>
                              </a>
                            ) : (
                              <div className={CONTACT_EMPTY_CLASS}>
                                <HugeiconsIcon icon={Mail01Icon} size={17} />
                                Sin email
                              </div>
                            )}
                            {user.phone ? (
                              <a
                                href={`tel:${user.phone}`}
                                className={CONTACT_ACTION_CLASS}
                              >
                                <HugeiconsIcon icon={CallIcon} size={17} className="shrink-0" />
                                <span className="truncate">{user.phone}</span>
                              </a>
                            ) : (
                              <div className={CONTACT_EMPTY_CLASS}>
                                <HugeiconsIcon icon={CallIcon} size={17} />
                                Sin teléfono
                              </div>
                            )}
                          </div>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {user.username && (
                              <MetaChip>@{user.username}</MetaChip>
                            )}
                            <MetaChip>
                              Alta {formatDateShort(user.createdAt, false)}
                            </MetaChip>
                            {user.birthday && (
                              <MetaChip>
                                Nac. {formatDateShort(user.birthday, false)}
                              </MetaChip>
                            )}
                          </div>
                        </section>

                        <section className={DETAIL_SECTION_CLASS}>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={DETAIL_SECTION_TITLE_CLASS}>
                              <ToneIcon icon={Calendar03Icon} tone={METRIC_TONE.activities} size="card" />
                              Actividad reciente
                            </h4>
                            {counts.actividad > 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveTab("actividad")}
                                className={SEE_ALL_CLASS}
                              >
                                Ver todo
                                <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                              </button>
                            )}
                          </div>
                          {recentActivities.length === 0 ? (
                            <div className="mt-3">
                              <EmptyBlock message="Aún no hay actividades registradas." />
                            </div>
                          ) : (
                            <ul className={cn(DETAIL_LIST_CLASS, "mt-1")}>
                              {recentActivities.map((a) => (
                                <li key={a.id} className="py-2.5 last:pb-0">
                                  <p className="text-sm font-medium text-dash-ink">
                                    {a.type}
                                    {a.businessLead?.businessName
                                      ? ` · ${a.businessLead.businessName}`
                                      : ""}
                                  </p>
                                  <p className={cn(DETAIL_META_CLASS, "mt-0.5")}>
                                    {formatDateShort(a.activityDate, false)}
                                    {a.result ? ` · ${a.result}` : ""}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </section>

                        <section className={DETAIL_SECTION_CLASS}>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={DETAIL_SECTION_TITLE_CLASS}>
                              <ToneIcon icon={Task01Icon} tone={METRIC_TONE.followUps} size="card" />
                              Próximos seguimientos
                            </h4>
                            {counts.seguimientos > 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveTab("seguimientos")}
                                className={SEE_ALL_CLASS}
                              >
                                Ver todo
                                <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                              </button>
                            )}
                          </div>
                          {upcomingFollowUps.length === 0 ? (
                            <div className="mt-3">
                              <EmptyBlock message="Sin seguimientos programados." />
                            </div>
                          ) : (
                            <ul className={cn(DETAIL_LIST_CLASS, "mt-1")}>
                              {upcomingFollowUps.map((t) => (
                                <li key={t.id} className="py-2.5 last:pb-0">
                                  <p className="text-sm font-medium text-dash-ink">
                                    {t.businessLead?.businessName ?? "Cliente"}
                                  </p>
                                  <p className={cn(DETAIL_META_CLASS, "mt-0.5")}>
                                    {formatDateShort(t.scheduledDate, false)} ·{" "}
                                    {t.status}
                                    {t.priority ? ` · ${t.priority}` : ""}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </section>
                      </div>
                    )}

                    {activeTab === "clientes" && (
                      <div className="space-y-3">
                        <p className="text-sm text-dash-muted">
                          Clientes asignados a este vendedor.
                        </p>
                        {user.businessLeadsAssigned.length === 0 ? (
                          <EmptyBlock message="Sin clientes asignados." />
                        ) : (
                          <ul className={DETAIL_LIST_CARD_CLASS}>
                            {user.businessLeadsAssigned.map((lead) => {
                              const leadId = lead.id;
                              const name = lead.businessName || "Cliente";
                              const s = lead.status?.[0] ?? null;
                              return (
                                <li
                                  key={lead.id}
                                  className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center"
                                >
                                  <div className="min-w-0 flex-1 space-y-1.5">
                                    {leadId ? (
                                      <Link
                                        href={Routes.panelLead(leadId)}
                                        onClick={onClose}
                                        className={cn(INK_LINK_CLASS, "block truncate text-sm font-semibold")}
                                      >
                                        {name}
                                      </Link>
                                    ) : (
                                      <p className="truncate text-sm font-semibold text-dash-ink">
                                        {name}
                                      </p>
                                    )}
                                    {(s?.pipelineStatus || s?.opportunityLevel) && (
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {s?.pipelineStatus && (
                                          <PipelineStatusDot
                                            status={s.pipelineStatus}
                                            variant="pill"
                                            size="sm"
                                          />
                                        )}
                                        {s?.opportunityLevel && (
                                          <MetaChip>{s.opportunityLevel}</MetaChip>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  {canUnassign && (
                                    <button
                                      type="button"
                                      onClick={() => handleUnassignLead(lead.id)}
                                      disabled={unassigningLeadId === lead.id}
                                      className={UNASSIGN_BUTTON_CLASS}
                                    >
                                      {unassigningLeadId === lead.id ? (
                                        <span className={cn(SPINNER_CLASS, "size-4")} />
                                      ) : (
                                        <HugeiconsIcon
                                          icon={UserRemove01Icon}
                                          size={16}
                                        />
                                      )}
                                      Desasignar
                                    </button>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}

                    {activeTab === "actividad" && (
                      <div>
                        {user.salesActivities.length === 0 ? (
                          <EmptyBlock message="Sin actividades registradas." />
                        ) : (
                          <ul className={DETAIL_LIST_CARD_CLASS}>
                            {[...user.salesActivities]
                              .sort(
                                (a, b) =>
                                  new Date(b.activityDate).getTime() -
                                  new Date(a.activityDate).getTime(),
                              )
                              .map((a) => (
                                <li key={a.id} className="flex gap-3 px-4 py-3">
                                  <ToneIcon icon={Calendar03Icon} tone={METRIC_TONE.activities} className="mt-0.5" />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                      <p className="text-sm font-semibold text-dash-ink">
                                        {a.type}
                                      </p>
                                      <p className={DETAIL_META_CLASS}>
                                        {formatDateShort(a.activityDate, false)}
                                      </p>
                                    </div>
                                    {a.businessLead?.businessName && (
                                      <p className="mt-0.5 text-sm text-dash-muted">
                                        {a.businessLead.businessName}
                                      </p>
                                    )}
                                    {(a.result || a.comments) && (
                                      <p className="mt-1 text-xs text-dash-muted">
                                        {[a.result, a.comments]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </p>
                                    )}
                                  </div>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {activeTab === "propuestas" && (
                      <div>
                        {user.proposals.length === 0 ? (
                          <EmptyBlock message="Sin propuestas." />
                        ) : (
                          <ul className={DETAIL_LIST_CARD_CLASS}>
                            {user.proposals.map((p) => (
                              <li key={p.id} className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                  <ToneIcon icon={FileAttachmentIcon} tone={METRIC_TONE.proposals} className="mt-0.5" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-dash-ink">
                                      {p.businessLead?.businessName ?? "Cliente"}
                                    </p>
                                    <p className={cn(DETAIL_META_CLASS, "mt-0.5")}>
                                      {formatDateShort(p.sentDate, false)} ·{" "}
                                      {p.status}
                                      {p.amount != null
                                        ? ` · $${p.amount.toLocaleString("es-MX")}`
                                        : ""}
                                    </p>
                                  </div>
                                  {updatingProposalId === p.id && (
                                    <span className={cn(SPINNER_CLASS, "size-4 shrink-0")} />
                                  )}
                                </div>
                                {(p.status === PROPOSAL_STATUS.COMPRADA ||
                                  (p.approved ?? false)) && (
                                  <div className="mt-2.5 flex flex-col gap-1 border-t border-dash-line pt-2 pl-[38px] sm:flex-row sm:flex-wrap sm:gap-4">
                                    {p.status === PROPOSAL_STATUS.COMPRADA && (
                                      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg">
                                        <input
                                          type="checkbox"
                                          checked={p.approved ?? false}
                                          disabled={updatingProposalId === p.id}
                                          onChange={(e) =>
                                            handleApprovedChange(
                                              p.id,
                                              e.target.checked,
                                            )
                                          }
                                          className={CHECKBOX_CLASS}
                                        />
                                        <span className="text-sm text-dash-soft">
                                          Aprobar propuesta
                                        </span>
                                      </label>
                                    )}
                                    {(p.approved ?? false) && (
                                      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg">
                                        <input
                                          type="checkbox"
                                          checked={p.paid ?? false}
                                          disabled={updatingProposalId === p.id}
                                          onChange={(e) =>
                                            handlePaidChange(
                                              p.id,
                                              e.target.checked,
                                            )
                                          }
                                          className={CHECKBOX_CLASS}
                                        />
                                        <span className="text-sm text-dash-soft">
                                          Comisión pagada
                                        </span>
                                      </label>
                                    )}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {activeTab === "seguimientos" && (
                      <div>
                        {user.followUpTasks.length === 0 ? (
                          <EmptyBlock message="Sin tareas de seguimiento." />
                        ) : (
                          <ul className={DETAIL_LIST_CARD_CLASS}>
                            {[...user.followUpTasks]
                              .sort(
                                (a, b) =>
                                  new Date(a.scheduledDate).getTime() -
                                  new Date(b.scheduledDate).getTime(),
                              )
                              .map((t) => (
                                <li key={t.id} className="flex gap-3 px-4 py-3">
                                  <ToneIcon icon={Task01Icon} tone={METRIC_TONE.followUps} className="mt-0.5" />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                      <p className="text-sm font-semibold text-dash-ink">
                                        {t.businessLead?.businessName ?? "Cliente"}
                                      </p>
                                      <p className={DETAIL_META_CLASS}>
                                        {formatDateShort(t.scheduledDate, false)}
                                      </p>
                                    </div>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                      <MetaChip>{t.status}</MetaChip>
                                      {t.priority && (
                                        <MetaChip>{t.priority}</MetaChip>
                                      )}
                                    </div>
                                    {t.notes && (
                                      <p className="mt-2 text-xs text-dash-muted">
                                        {t.notes}
                                      </p>
                                    )}
                                  </div>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
