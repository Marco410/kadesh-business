"use client";

import { useQuery } from "@apollo/client";
import {
  TECH_BUSINESS_LEADS_COUNT_QUERY,
  TECH_PROPOSALS_QUERY,
  type TechBusinessLeadsCountVariables,
  type TechBusinessLeadsCountResponse,
  type TechProposalsResponse,
  type TechProposalsBySellerVariables,
} from "kadesh/components/profile/sales/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
import { PIPELINE_STATUS, PLAN_FEATURE_KEYS, PROPOSAL_STATUS } from "kadesh/constants/constans";
import { formatCurrency } from "kadesh/utils/format-currency";
import { useRouter } from "next/navigation";
import { useSubscription } from "./SubscriptionContext";
import { InfoTooltip } from "kadesh/components/shared";
import { cn } from "kadesh/utils/cn";
import { META_CLASS } from "./clientesStyles";
import { ToneIcon, TONE_TEXT_CLASS, type AppTone } from "kadesh/components/app-shell";
import { CallIcon, ChampionIcon, Clock01Icon, DollarCircleIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

interface StatsSectionProps {
  userId: string;
  companyId: string | null;
  isAdminCompany: boolean;
  /** Admin empresa o user_company: conteos de leads a nivel empresa (misma lógica que la tabla). */
  companyWideLeadScope?: boolean;
  salesComission: number;
}

export default function StatsSection({
  userId,
  companyId,
  isAdminCompany,
  companyWideLeadScope,
  salesComission,
}: StatsSectionProps) {
  const router = useRouter();
  const { subscription } = useSubscription();
  const { currentWorkspaceId } = useWorkspaceContext();

  const scopeLeadsByCompany = companyWideLeadScope ?? isAdminCompany;

  const where = {
    ...(!scopeLeadsByCompany ? { salesPerson: { some: { id: { equals: userId } } } } : {}),
    ...(companyId != null && {
      saasCompany: { some: { id: { equals: companyId } } },
    }),
   
  };

  const { data: leadsCountData } = useQuery<
    TechBusinessLeadsCountResponse,
    TechBusinessLeadsCountVariables
  >(TECH_BUSINESS_LEADS_COUNT_QUERY, {
    variables: { where },
    skip: !userId,
  });

  const leadsCount = leadsCountData?.techBusinessLeadsCount ?? 0;

  // Estatus compartido de la empresa (uno por lead); los conteos de abajo son de mis leads asignados.
  const companyStatus =
    companyId != null ? { saasCompany: { id: { equals: companyId } } } : {};
  
  const proposalsWhere = mergeWorkspaceFilter(
    { assignedSeller: { id: { equals: userId } } },
    currentWorkspaceId
  );

  const { data: proposalsData } = useQuery<
    TechProposalsResponse,
    TechProposalsBySellerVariables
  >(TECH_PROPOSALS_QUERY, {
    variables: {
      where: proposalsWhere,
    },
    skip: !userId,
  });

  const { data: contactadosData } = useQuery<
    TechBusinessLeadsCountResponse,
    TechBusinessLeadsCountVariables
  >(TECH_BUSINESS_LEADS_COUNT_QUERY, {
    variables: {
      where: {
        salesPerson: { some: { id: { equals: userId } } },
        status: {
          some: {
            ...companyStatus,
            firstContactDate: { not: null },
          },
        },
      },
    },
    skip: !userId,
  });

  const { data: clientesGanadosData } = useQuery<
    TechBusinessLeadsCountResponse,
    TechBusinessLeadsCountVariables
  >(TECH_BUSINESS_LEADS_COUNT_QUERY, {
    variables: {
      where: {
        salesPerson: { some: { id: { equals: userId } } },
        status: {
          some: {
            ...companyStatus,
            pipelineStatus: { equals: PIPELINE_STATUS.CERRADO_GANADO },
          },
        },
      },
    },
    skip: !userId,
  });

  const allProposals = proposalsData?.techProposals ?? [];

  const ganancias = allProposals
    .filter((p) => p.status === PROPOSAL_STATUS.COMPRADA && p.approved && !p.paid)
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);
  const comisionesSinCierre = allProposals
    .filter((p) => (p.status === PROPOSAL_STATUS.ENVIADA || p.status === PROPOSAL_STATUS.PENDIENTE))
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);

  const clientesGanados = clientesGanadosData?.techBusinessLeadsCount ?? 0;
  const contactados = contactadosData?.techBusinessLeadsCount ?? 0;

  const commissionNote =
    salesComission > 0 ? `al ${salesComission}% de comisión` : null;

  // One strip with four cells (2×2 on phones, 4 across from md), not four separate cards.
  const cells: Array<{
    label: string;
    tooltip: string;
    value: string;
    note?: string | null;
    accent?: boolean;
    /** Color layer: tinted 26px tile next to the label. */
    icon: IconSvgElement;
    tone: AppTone;
    /** Numeral in the tone's color (Clientes ganados). */
    toneValue?: boolean;
  }> = [
    {
      label: "Contactados",
      tooltip:
        "Contactados son los leads que se han contactado por primera vez por el vendedor. En los detalles del lead en 'Primer contacto'",
      value: contactados.toLocaleString("es-MX"),
      icon: CallIcon,
      tone: "blue",
    },
    {
      label: "Clientes ganados",
      tooltip:
        "Clientes ganados son los leads que han sido cerrados como ganados por el vendedor.",
      value: clientesGanados.toLocaleString("es-MX"),
      icon: ChampionIcon,
      tone: "green",
      toneValue: true,
    },
    {
      label: "Mis comisiones",
      tooltip:
        "Comisión sobre propuestas con estado Comprada, no pagadas y aprobadas por el administrador.",
      value: formatCurrency((ganancias * salesComission) / 100),
      note: commissionNote,
      accent: true,
      icon: DollarCircleIcon,
      tone: "orange",
    },
    {
      label: "Comisiones sin cierre",
      tooltip: "Comisión sobre propuestas con estado Enviada o Pendiente.",
      value: formatCurrency((comisionesSinCierre * salesComission) / 100),
      note: commissionNote,
      icon: Clock01Icon,
      tone: "amber",
    },
  ];

  return (
    <section
      aria-label="Resumen de clientes"
      className="grid grid-cols-2 rounded-[20px] border border-dash-line bg-dash-surface md:grid-cols-4"
    >
      {cells.map((cell, index) => (
        <div
          key={cell.label}
          className={cn(
            "min-w-0 px-4 py-4 sm:px-[18px]",
            // Dividers: 2×2 grid on phones, one row from md.
            index % 2 === 0 && "border-r border-dash-line",
            index < 2 && "border-b border-dash-line md:border-b-0",
            index === 1 && "md:border-r",
            index === 3 && "md:border-r-0",
          )}
        >
          <p className={cn(META_CLASS, "flex items-center gap-1 text-[0.64rem]")}>
            <ToneIcon icon={cell.icon} tone={cell.tone} className="mr-1" />
            <span className="min-w-0">{cell.label}</span>
            <InfoTooltip text={cell.tooltip} className="shrink-0 normal-case tracking-normal [&_svg]:size-3.5" />
          </p>
          <p
            className={cn(
              "mt-2 truncate font-k-display text-[1.65rem] font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-[1.9rem]",
              cell.accent
                ? "text-[#b55e22] dark:text-[#ffa366]"
                : cell.toneValue
                  ? TONE_TEXT_CLASS[cell.tone]
                  : "text-dash-ink",
            )}
          >
            {cell.value}
          </p>
          {cell.note ? (
            <p className="mt-1.5 text-xs text-dash-muted">{cell.note}</p>
          ) : null}
        </div>
      ))}
    </section>
  );
}
