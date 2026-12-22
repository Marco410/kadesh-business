"use client";

import { useMemo } from "react";
import { PIPELINE_STATUS } from "kadesh/constants/constans";
import { PipelineBars } from "kadesh/components/panel/dashboard";
import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Call02Icon,
  UserGroupIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import {
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  formatCredits,
  formatMoney,
} from "../../../../ui";
import type { AdminCompanyInsights } from "../../../clients-queries";
import { pipelineLabel, sortByPipeline } from "../../format";

const WON = PIPELINE_STATUS.CERRADO_GANADO;
const LOST = [PIPELINE_STATUS.CERRADO_PERDIDO, PIPELINE_STATUS.DESCARTADO] as string[];
/** De "03 - Contactado" a "13 - Cerrado Perdido": descartado no implica que se contactó. */
const CONTACTED_OR_LATER = Object.values(PIPELINE_STATUS).slice(2, 13) as string[];

/** Embudo de la empresa y lo que ha ganado o perdido. */
export default function PipelineView({ insights }: { insights: AdminCompanyInsights | null }) {
  const rows = useMemo(() => sortByPipeline(insights?.pipeline ?? []), [insights?.pipeline]);
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const count = (keys: string[]) =>
    rows.filter((r) => keys.includes(r.key)).reduce((sum, r) => sum + r.count, 0);
  const won = count([WON]);
  const lost = count(LOST);
  const contacted = count(CONTACTED_OR_LATER);
  const accepted = (insights?.proposalsByStatus ?? [])
    .filter((p) => p.key === "Aceptada" || p.key === "Comprada")
    .reduce((sum, p) => sum + p.amount, 0);

  const bars = rows.map((row) => ({
    status: row.key,
    label: pipelineLabel(row.key),
    count: row.count,
    value: 0,
  }));

  return (
    <div className="flex flex-col gap-4">
      <AdminStatStrip columns="grid-cols-2 lg:grid-cols-4" ariaLabel="Pipeline">
        <AdminStatTile bare icon={UserGroupIcon} iconTone="blue" label="Leads en pipeline" value={formatCredits(total)} />
        <AdminStatTile
          bare
          icon={Call02Icon}
          iconTone="blue"
          label="Contactados o más"
          value={formatCredits(contacted)}
          hint={total ? `${Math.round((contacted / total) * 100)}% del total` : undefined}
        />
        <AdminStatTile
          bare
          icon={CheckmarkCircle02Icon}
          iconTone="green"
          label="Ganados"
          value={formatCredits(won)}
          tone={won ? "success" : "default"}
          hint={accepted ? `${formatMoney(accepted, "MXN")} en propuestas aceptadas` : undefined}
        />
        <AdminStatTile bare icon={Cancel01Icon} iconTone="red" label="Perdidos o descartados" value={formatCredits(lost)} />
      </AdminStatStrip>
      <AdminSectionCard
        title="Leads por etapa"
        icon={WorkflowSquare03Icon}
        tone="blue"
        description={
          insights?.leadsWithoutOwner
            ? `${insights.leadsWithoutOwner} lead${insights.leadsWithoutOwner === 1 ? "" : "s"} sin vendedor asignado.`
            : undefined
        }
      >
        <PipelineBars bars={bars} variant="tinted" />
      </AdminSectionCard>
    </div>
  );
}
