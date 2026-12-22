"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import type { TechBusinessLeadsResponse } from "kadesh/components/profile/sales/queries";
import { PLAN_FEATURE_KEYS } from "kadesh/constants/constans";
import { hasPlanFeature } from "./helpers/plan-features";
import { useSubscription } from "./SubscriptionContext";
import { Routes } from "kadesh/core/routes";
import { getCategoryLabel } from "./helpers/category";
import { companyLeadStatus } from "./helpers/company-lead-status";
import { ApolloError } from "@apollo/client";
import { CopyPhoneButton } from "./CopyPhoneButton";
import LeadsPageNav from "./LeadsPageNav";
import type { LeadsPageSize } from "./leadsPagination";
import LeadCheckbox from "./LeadCheckbox";
import { PipelineStatusDot } from "./PipelineStatusDot";
import { TONE_TILE_CLASS, personTone } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  MINI_ICON_BUTTON_CLASS,
  SELECTED_TINT_CLASS,
  leadSourceToneClass,
} from "./clientesStyles";

// The chat (messages, templates, start-message picker) only loads when someone opens it from a row.
const WhatsAppChatModal = dynamic(
  () => import("kadesh/components/profile/whatsapp/WhatsAppChatModal"),
  { ssr: false },
);

const thClass =
  "border-b border-dash-line bg-dash-surface-2 px-3.5 py-3 text-left font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] whitespace-nowrap text-dash-muted";

const tdClass = "px-3.5 py-3 align-middle whitespace-nowrap";

/**
 * Column visibility by width (nothing is dropped, only shown when it fits). The menu is fixed
 * from `lg`, so the content is narrower at 1024 than at 960. Below 700px the table becomes a list.
 */
const COL_ASSIGNEE = "hidden min-[56.25rem]:table-cell lg:hidden xl:table-cell";
const COL_PLACE = "hidden xl:table-cell";
const COL_SOURCE = "hidden min-[90rem]:table-cell";
const COL_WIDE = "hidden min-[1500px]:table-cell";

const WHATSAPP_BUTTON_CLASS = `${MINI_ICON_BUTTON_CLASS} text-[#1f8f4e] hover:bg-[#1f8f4e]/10 dark:text-[#3ecf7a] dark:hover:bg-[#3ecf7a]/10`;

function personName(person: { name?: string | null; lastName?: string | null } | null | undefined): string {
  return [person?.name, person?.lastName].filter(Boolean).join(" ").trim();
}

function initialsOf(person: { name?: string | null; lastName?: string | null } | null | undefined): string {
  const first = person?.name?.trim()?.[0] ?? "";
  const last = person?.lastName?.trim()?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "?";
}

type LeadItem = TechBusinessLeadsResponse["techBusinessLeads"][number];

interface SalesLeadsTableProps {
  leads: LeadItem[];
  loading: boolean;
  error: ApolloError | undefined;
  /** Mostrar columna de selección para asignación masiva. */
  selectable?: boolean;
  selectedLeadIds?: Set<string>;
  onToggleLead?: (leadId: string) => void;
  onToggleAll?: (leadIds: string[]) => void;
  totalCount?: number;
  pageSize?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: LeadsPageSize) => void;
  isAdminCompany?: boolean;
}

export default function SalesLeadsTable({
  leads,
  loading,
  error,
  selectable = false,
  selectedLeadIds = new Set(),
  onToggleLead,
  onToggleAll,
  totalCount = 0,
  pageSize = 25,
  currentPage = 1,
  onPageChange,
  onPageSizeChange,
  isAdminCompany = false,
}: SalesLeadsTableProps) {
  const router = useRouter();
  const { subscription } = useSubscription();
  const canWhatsApp = hasPlanFeature(subscription?.planFeatures, PLAN_FEATURE_KEYS.WHATSAPP);
  // Kept after closing so the modal can play its exit animation.
  const [chatLead, setChatLead] = useState<{ id: string; name: string } | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const leadIds = leads.map((l) => l.id);
  const allSelected =
    leadIds.length > 0 && leadIds.every((id) => selectedLeadIds.has(id));
  const someSelected = leadIds.some((id) => selectedLeadIds.has(id));
  const selectAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = selectAllRef.current;
    if (el) el.indeterminate = someSelected && !allSelected;
  }, [someSelected, allSelected]);

  if (error && leads.length === 0) {
    return (
      <div className="w-full rounded-[20px] border border-dash-line bg-dash-surface p-6 text-sm text-[#b42318] dark:text-[#f87171]">
        No se pudieron cargar los clientes. Intenta de nuevo más tarde.
      </div>
    );
  }

  if (loading && leads.length === 0) {
    return (
      <div className="w-full overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface">
        <div className="h-11 border-b border-dash-line bg-dash-surface-2" />
        <div className="divide-y divide-dash-line">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex h-14 items-center px-4">
              <div className="dash-shimmer h-3 w-full max-w-md rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!loading && leads.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center rounded-[20px] border border-dash-line bg-dash-surface px-6 py-12 text-center">
        <p className="font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
          No hay clientes en esta vista
        </p>
        <p className="mt-1.5 text-sm text-dash-muted">
          Prueba a cambiar los filtros o el estado del pipeline.
        </p>
        <Link
          href={Routes.panel}
          className={cn(ACCENT_PILL_CLASS, "mt-5 h-11 pr-1 pl-[18px] text-[0.92rem]")}
        >
          Ir a Extracción B2B
          <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2} />
          </span>
        </Link>
      </div>
    );
  }

  const openLead = (leadId: string) => router.push(Routes.panelLead(leadId));
  const openChat = (lead: LeadItem) => {
    setChatLead({ id: lead.id, name: lead.businessName || "" });
    setChatOpen(true);
  };

  const renderAssignee = (lead: LeadItem) => {
    const persons = lead.salesPerson ?? [];
    const count = persons.length;
    if (isAdminCompany && count > 1) {
      const names = persons
        .map((sp) => personName(sp) || "Sin nombre")
        .join(", ");
      const tooltipText = names || `${count} vendedores asignados`;
      return (
        <span className="group relative inline-flex">
          <span
            aria-describedby={lead.id ? `tooltip-${lead.id}-sp` : undefined}
            className={cn(
              "inline-flex h-6 cursor-help items-center rounded-full bg-dash-surface-2 px-2.5 text-xs font-medium text-dash-ink",
              FOCUS_RING_CLASS,
            )}
            tabIndex={0}
          >
            {count} asignado{count !== 1 ? "s" : ""}
          </span>
          <span
            id={lead.id ? `tooltip-${lead.id}-sp` : undefined}
            role="tooltip"
            className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 max-w-[200px] -translate-x-1/2 rounded-lg bg-dash-ink px-3 py-2 text-center text-xs font-normal whitespace-normal text-dash-on-ink opacity-0 shadow-dash transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
          >
            {tooltipText}
          </span>
        </span>
      );
    }
    const person = persons[0];
    const name = personName(person);
    if (!name) {
      return <span className="text-dash-muted">Sin asignar</span>;
    }
    return (
      <span className="inline-flex items-center gap-2 text-dash-soft">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-[26px] shrink-0 place-items-center rounded-full text-[0.68rem] font-bold",
            TONE_TILE_CLASS[personTone(person?.id || name)],
          )}
        >
          {initialsOf(person)}
        </span>
        {name}
      </span>
    );
  };

  const phoneActions = (lead: LeadItem) =>
    lead.phone ? (
      <>
        <CopyPhoneButton phone={lead.phone} />
        {canWhatsApp && (
          <button
            type="button"
            onClick={() => openChat(lead)}
            className={WHATSAPP_BUTTON_CLASS}
            aria-label={`Abrir WhatsApp con ${lead.businessName || "este cliente"}`}
            title="WhatsApp"
          >
            <HugeiconsIcon icon={WhatsappIcon} className="size-[15px]" />
          </button>
        )}
      </>
    ) : null;

  return (
    <div className="w-full">
      <div
        className="relative overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface"
        aria-busy={loading}
      >
        {loading && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-[color-mix(in_srgb,var(--dash-surface)_55%,transparent)]" />
        )}

        {/* ≥700px: table. */}
        <div className="hidden overflow-x-auto min-[700px]:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {selectable && (
                  <th className={cn(thClass, "w-11 pr-0")}>
                    <LeadCheckbox
                      ref={selectAllRef}
                      checked={allSelected}
                      onChange={() => onToggleAll?.(leadIds)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Seleccionar todos los de esta página"
                    />
                  </th>
                )}
                <th className={thClass}>Empresa</th>
                <th className={thClass}>Pipeline</th>
                <th className={thClass}>Teléfono</th>
                <th className={cn(thClass, COL_PLACE)}>Ubicación</th>
                <th className={cn(thClass, COL_WIDE)}>Oportunidad</th>
                <th className={cn(thClass, COL_WIDE)}>Rating</th>
                <th className={cn(thClass, COL_SOURCE)}>Fuente</th>
                <th className={cn(thClass, COL_ASSIGNEE)}>Asignado</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const leadStatus = companyLeadStatus(lead.status);
                const isSelected = selectedLeadIds.has(lead.id);
                const place = [lead.city, lead.country].filter(Boolean).join(" · ");
                return (
                  <tr
                    key={lead.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => openLead(lead.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openLead(lead.id);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-dash-line text-dash-soft transition-colors last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]",
                      isSelected ? SELECTED_TINT_CLASS : "hover:bg-dash-hover",
                    )}
                  >
                    {selectable && (
                      <td
                        className={cn(tdClass, "w-11 pr-0")}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <LeadCheckbox
                          checked={isSelected}
                          onChange={() => onToggleLead?.(lead.id)}
                          aria-label={`Seleccionar ${lead.businessName}`}
                        />
                      </td>
                    )}
                    <td className={tdClass}>
                      <span
                        className="block max-w-[13rem] truncate font-semibold text-dash-ink min-[1400px]:max-w-[18rem]"
                        title={lead.businessName || undefined}
                      >
                        {lead.businessName || "—"}
                      </span>
                      <span className="block max-w-[13rem] truncate text-[0.78rem] text-dash-muted min-[1400px]:max-w-[18rem]">
                        {getCategoryLabel(lead.category)}
                      </span>
                    </td>
                    <td className={tdClass}>
                      {leadStatus?.pipelineStatus ? (
                        <PipelineStatusDot status={leadStatus.pipelineStatus} variant="pill" />
                      ) : (
                        <span className="text-dash-muted">—</span>
                      )}
                    </td>
                    <td
                      className={tdClass}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      {lead.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <a
                            href={`tel:${lead.phone.replace(/\s/g, "")}`}
                            className={cn(
                              "mr-1 rounded font-k-mono text-[0.8rem] text-dash-ink hover:underline",
                              FOCUS_RING_CLASS,
                            )}
                          >
                            {lead.phone}
                          </a>
                          {phoneActions(lead)}
                        </span>
                      ) : (
                        <span className="text-dash-muted">—</span>
                      )}
                    </td>
                    <td className={cn(tdClass, COL_PLACE)}>
                      {place || lead.state ? (
                        <>
                          <span className="block">{place || "—"}</span>
                          {lead.state && lead.state !== lead.city ? (
                            <span className="block text-[0.78rem] text-dash-muted">
                              {lead.state}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-dash-muted">—</span>
                      )}
                    </td>
                    <td className={cn(tdClass, COL_WIDE)}>
                      <span
                        className={cn(
                          "text-[0.8rem]",
                          leadStatus?.opportunityLevel === "Alta" && "font-semibold text-dash-ink",
                          !leadStatus?.opportunityLevel && "text-dash-muted",
                        )}
                      >
                        {leadStatus?.opportunityLevel ?? "—"}
                      </span>
                    </td>
                    <td className={cn(tdClass, COL_WIDE)}>
                      {lead.rating != null ? (
                        <span className="font-k-mono text-[0.8rem] text-dash-ink tabular-nums">
                          ★ {lead.rating}
                        </span>
                      ) : (
                        <span className="text-dash-muted">—</span>
                      )}
                    </td>
                    <td className={cn(tdClass, COL_SOURCE)}>
                      {lead.source ? (
                        <span
                          className={cn(
                            "inline-flex h-6 items-center rounded-full px-[9px] text-[0.74rem] font-medium",
                            leadSourceToneClass(lead.source),
                          )}
                        >
                          {lead.source}
                        </span>
                      ) : (
                        <span className="text-dash-muted">—</span>
                      )}
                    </td>
                    <td className={cn(tdClass, COL_ASSIGNEE)}>{renderAssignee(lead)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* <700px: one compact item per lead. */}
        <ul className="divide-y divide-dash-line min-[700px]:hidden">
          {leads.map((lead) => {
            const leadStatus = companyLeadStatus(lead.status);
            const isSelected = selectedLeadIds.has(lead.id);
            return (
              <li
                key={lead.id}
                className={cn(
                  "relative grid grid-cols-[1fr_auto] items-start gap-3 px-3.5 py-3.5",
                  selectable && "grid-cols-[auto_1fr_auto]",
                  isSelected && SELECTED_TINT_CLASS,
                )}
              >
                {selectable && (
                  <LeadCheckbox
                    wrapperClassName="relative z-10 mt-0.5"
                    checked={isSelected}
                    onChange={() => onToggleLead?.(lead.id)}
                    aria-label={`Seleccionar ${lead.businessName}`}
                  />
                )}
                <div className="min-w-0">
                  <Link
                    href={Routes.panelLead(lead.id)}
                    className={cn(
                      "block truncate rounded font-semibold text-dash-ink after:absolute after:inset-0",
                      FOCUS_RING_CLASS,
                    )}
                  >
                    {lead.businessName || "Sin nombre"}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-dash-muted">
                    {leadStatus?.pipelineStatus ? (
                      <PipelineStatusDot status={leadStatus.pipelineStatus} variant="pill" size="sm" />
                    ) : null}
                    <span>{getCategoryLabel(lead.category)}</span>
                  </div>
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone.replace(/\s/g, "")}`}
                      className={cn(
                        "relative z-10 mt-1 inline-block rounded font-k-mono text-[0.76rem] text-dash-soft",
                        FOCUS_RING_CLASS,
                      )}
                    >
                      {lead.phone}
                    </a>
                  ) : null}
                </div>
                <div className="relative z-10 flex items-center gap-0.5">
                  {phoneActions(lead)}
                </div>
              </li>
            );
          })}
        </ul>

        <LeadsPageNav
          totalCount={totalCount}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          loading={loading}
          className="border-t border-dash-line px-3.5 py-3"
        />
      </div>
      {chatLead && (
        <WhatsAppChatModal
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          leadId={chatLead.id}
          leadName={chatLead.name}
        />
      )}
    </div>
  );
}
