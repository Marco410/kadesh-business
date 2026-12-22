"use client";

import { useMemo, type ReactNode } from "react";
import { useQuery } from "@apollo/client";
import type { IconSvgElement } from "@hugeicons/react";
import { Calendar03Icon, CheckListIcon, Invoice01Icon, Task01Icon } from "@hugeicons/core-free-icons";
import { EVENT_TONES } from "kadesh/constants/constans";
import { ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { HAIRLINE_LIST_CLASS, tonePill } from "../../../clientsStyles";
import { formatDateShort } from "kadesh/utils/format-date";
import {
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatusBadge,
  formatMoney,
  formatPersonName,
} from "../../../../ui";
import {
  ADMIN_COMPANY_FOLLOW_UP_QUERY,
  companyFollowUpVariables,
  type AdminCompanyFollowUpResponse,
} from "../../../crm-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

const FOLLOW_UP_PENDING = "Pendiente";

function todayYmd() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function Row({
  title,
  meta,
  aside,
  icon,
  tone,
}: {
  title: ReactNode;
  meta: ReactNode;
  aside?: ReactNode;
  icon: IconSvgElement;
  tone: AppTone;
}) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <ToneIcon icon={icon} tone={tone} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-dash-ink">{title}</p>
        <p className="text-xs text-dash-muted">{meta}</p>
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </li>
  );
}

/** Proposal pill: paid/approved green, rejected red, the rest gray (the status is free text). */
function proposalTone(p: { status: string | null; paid: boolean | null; approved: boolean | null }): AppTone {
  if (p.paid || p.approved || /acept|compr/i.test(p.status ?? "")) return "green";
  if (/rechaz/i.test(p.status ?? "")) return "red";
  return "gray";
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-dash-muted">{text}</p>;
}

/** Lo que el equipo registró en el CRM: actividades, seguimientos, tareas y propuestas. */
export default function FollowUpView({ companyId }: { companyId: string }) {
  const variables = useMemo(() => companyFollowUpVariables(companyId), [companyId]);
  const { data, loading, error } = useQuery<AdminCompanyFollowUpResponse>(
    ADMIN_COMPANY_FOLLOW_UP_QUERY,
    { variables, fetchPolicy: "cache-and-network" },
  );

  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />;
  if (loading && !data) return <AdminLoadingRows rows={6} />;
  if (!data) return null;

  const today = todayYmd();
  const person = (p: { name: string; lastName: string | null } | null) =>
    p ? formatPersonName(p.name, p.lastName) : "Sin asignar";

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <AdminSectionCard
        title={`Actividades (${data.techSalesActivitiesCount})`}
        description="Llamadas, WhatsApp, correos y reuniones registradas."
        icon={Calendar03Icon}
        tone={EVENT_TONES.activity}
      >
        {data.techSalesActivities.length === 0 ? (
          <Empty text="Sin actividades registradas." />
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {data.techSalesActivities.map((a) => (
              <Row
                key={a.id}
                icon={Calendar03Icon}
                tone={EVENT_TONES.activity}
                title={`${a.type ?? "Actividad"} · ${a.businessLead?.businessName ?? "Sin lead"}`}
                meta={[
                  formatDateShort(a.activityDate ?? a.createdAt, true),
                  person(a.createdBy ?? a.assignedSeller),
                  a.result || a.title || null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </ul>
        )}
      </AdminSectionCard>

      <AdminSectionCard
        title={`Seguimientos (${data.techFollowUpTasksCount})`}
        description="Los vencidos y sin completar se marcan en rojo."
        icon={CheckListIcon}
        tone={EVENT_TONES.followup}
      >
        {data.techFollowUpTasks.length === 0 ? (
          <Empty text="Sin seguimientos." />
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {data.techFollowUpTasks.map((f) => {
              const overdue =
                f.status === FOLLOW_UP_PENDING &&
                Boolean(f.scheduledDate) &&
                (f.scheduledDate ?? "").slice(0, 10) < today;
              return (
                <Row
                  key={f.id}
                  icon={CheckListIcon}
                  tone={overdue ? "red" : EVENT_TONES.followup}
                  title={f.businessLead?.businessName ?? "Sin lead"}
                  meta={[
                    formatDateShort(f.scheduledDate, false),
                    person(f.assignedSeller),
                    f.notes || null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  aside={
                    <AdminStatusBadge
                      label={overdue ? "Vencido" : f.status ?? "—"}
                      className={tonePill(overdue ? "red" : "gray")}
                    />
                  }
                />
              );
            })}
          </ul>
        )}
      </AdminSectionCard>

      <AdminSectionCard title={`Tareas (${data.techTasksCount})`} icon={Task01Icon} tone={EVENT_TONES.task}>
        {data.techTasks.length === 0 ? (
          <Empty text="Sin tareas." />
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {data.techTasks.map((t) => (
              <Row
                key={t.id}
                icon={Task01Icon}
                tone={EVENT_TONES.task}
                title={t.title || "Tarea"}
                meta={[
                  t.dueDate ? `Vence ${formatDateShort(t.dueDate, false)}` : null,
                  person(t.responsible),
                  t.businessLead?.businessName ?? null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                aside={
                  t.priority ? (
                    <AdminStatusBadge label={t.priority} className={tonePill("gray")} />
                  ) : null
                }
              />
            ))}
          </ul>
        )}
      </AdminSectionCard>

      <AdminSectionCard
        title={`Propuestas (${data.techProposalsCount})`}
        icon={Invoice01Icon}
        tone={EVENT_TONES.proposal}
      >
        {data.techProposals.length === 0 ? (
          <Empty text="Sin propuestas." />
        ) : (
          <ul className={HAIRLINE_LIST_CLASS}>
            {data.techProposals.map((p) => (
              <Row
                key={p.id}
                icon={Invoice01Icon}
                tone={EVENT_TONES.proposal}
                title={`${formatMoney(p.amount, "MXN")} · ${p.businessLead?.businessName ?? "Sin lead"}`}
                meta={[
                  formatDateShort(p.sentDate, false),
                  person(p.assignedSeller),
                  p.product || null,
                  p.paid ? "Pagada" : p.approved ? "Aprobada" : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                aside={
                  <AdminStatusBadge label={p.status ?? "—"} className={tonePill(proposalTone(p))} />
                }
              />
            ))}
          </ul>
        )}
      </AdminSectionCard>
    </div>
  );
}
