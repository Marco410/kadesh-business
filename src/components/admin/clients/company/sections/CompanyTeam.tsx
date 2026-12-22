"use client";

import { Login03Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { ROLE_LABELS } from "../../../constants";
import {
  AdminAvatar,
  AdminButton,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "../../../ui";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_CLASS } from "../../../analytics/analyticsStyles";
import { LABEL_CLASS, MONO_META_CLASS, NEUTRAL_PILL_CLASS } from "../../clientsStyles";

const td = `${TD_BASE_CLASS} px-3 py-3 align-middle`;
const num = `${td} text-right font-k-display font-semibold tabular-nums text-dash-ink`;
import AuthLogList from "../../person/AuthLogList";
import type {
  AdminCompanyInsights,
  AdminCompanyMember,
} from "../../clients-queries";
import { formatMinutes, lastAccessAt } from "../format";

/** Quién usa la plataforma y quién no: uso por persona en la ventana de días. */
export default function CompanyTeam({
  companyId,
  members,
  insights,
  focusPersonId,
  onFocusPerson,
  onEditPerson,
}: {
  companyId: string;
  members: AdminCompanyMember[];
  insights: AdminCompanyInsights | null;
  focusPersonId: string | null;
  onFocusPerson: (userId: string) => void;
  onEditPerson: (userId: string) => void;
}) {
  const stats = new Map((insights?.team ?? []).map((m) => [m.userId, m]));
  const days = insights?.days ?? 30;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-dash-muted">
        Uso de cada persona en los últimos {days} días. Toca una fila para ponerla en foco.
      </p>
      <div className={cn(surfaceClass, "relative overflow-x-auto")}>
        <table className="w-full min-w-[1160px] text-left text-sm">
          <thead>
            <tr>
              <th className={TH_CLASS}>Persona</th>
              <th className={TH_CLASS}>Rol</th>
              <th className={TH_CLASS}>Accesos</th>
              <th className={TH_CLASS}>Tiempo activo</th>
              <th className={TH_CLASS}>Última acción</th>
              <th className={cn(TH_CLASS, "text-right")}>Leads</th>
              <th className={cn(TH_CLASS, "text-right")}>Actividades</th>
              <th className={cn(TH_CLASS, "text-right")}>Cotiz.</th>
              <th className={cn(TH_CLASS, "text-right")}>Extracc.</th>
              <th className={cn(TH_CLASS, "text-right")}>IA</th>
              <th className={cn(TH_CLASS, "text-right")}>WhatsApp</th>
              <th className={TH_CLASS}>Tours</th>
              <th className={TH_CLASS}>
                <span className="sr-only">Editar</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const s = stats.get(member.id);
              const selected = member.id === focusPersonId;
              const seenAt = lastAccessAt(member.lastLoginAt, s?.lastSeenAt);
              return (
                <tr
                  key={member.id}
                  onClick={() => onFocusPerson(member.id)}
                  className={cn(CLICK_ROW_CLASS, selected && "bg-dash-surface-2 shadow-[inset_3px_0_0_var(--dash-ink)]")}
                >
                  <td className={td}>
                    <div className="flex items-center gap-2.5">
                      <AdminAvatar name={member.name} lastName={member.lastName} size={32} />
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-1.5 font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                          {formatPersonName(member.name, member.lastName)}
                          {member.suspendedAt ? <AdminStatusBadge label="Suspendida" tone="danger" /> : null}
                        </p>
                        <p className={cn(MONO_META_CLASS, "truncate")}>{member.email ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      {member.roles.map((r) => (
                        <AdminStatusBadge key={r.name} label={ROLE_LABELS[r.name] ?? r.name} className={NEUTRAL_PILL_CLASS} />
                      ))}
                    </div>
                  </td>
                  <td className={cn(td, "text-dash-ink")}>
                    <span className="font-k-display font-semibold tabular-nums">{s?.logins ?? 0}</span>
                    {s?.failedLogins ? (
                      <span className="ml-1 text-xs font-medium text-tint-red-fg">({s.failedLogins} fallidos)</span>
                    ) : null}
                    <p className="whitespace-nowrap text-xs text-dash-faint">
                      {seenAt ? `Visto ${formatDateShort(seenAt, false)}` : "Nunca entró"}
                    </p>
                  </td>
                  <td className={cn(td, "text-dash-ink")}>
                    {s?.activeMinutes ? (
                      <>
                        <span className="whitespace-nowrap font-k-display font-semibold tabular-nums">
                          {formatMinutes(s.activeMinutes)}
                        </span>
                        <p className="whitespace-nowrap text-xs text-dash-faint">
                          en {s.activeDays} día{s.activeDays === 1 ? "" : "s"}
                        </p>
                      </>
                    ) : (
                      <span className="text-dash-faint">—</span>
                    )}
                  </td>
                  <td className={cn(td, "text-[13px] text-dash-muted")}>
                    {s?.lastActivityAt ? formatDate(s.lastActivityAt) : "—"}
                    {s?.changes ? (
                      <p className="whitespace-nowrap text-xs text-dash-faint">
                        {s.changes} cambio{s.changes === 1 ? "" : "s"} registrado{s.changes === 1 ? "" : "s"}
                      </p>
                    ) : null}
                  </td>
                  <td className={num}>{s?.leadsAssigned ?? 0}</td>
                  <td className={num}>{s?.activities ?? 0}</td>
                  <td className={num}>{s?.quotations ?? 0}</td>
                  <td className={num}>{s?.extractions ?? 0}</td>
                  <td className={num}>{s?.aiCalls ?? 0}</td>
                  <td className={num}>{s?.whatsappSent ?? 0}</td>
                  <td className={cn(td, "text-xs text-dash-muted")}>
                    {s ? `${s.toursCompleted} vistos · ${s.toursSkipped} saltados` : "—"}
                  </td>
                  <td className={cn(td, "text-right")}>
                    <AdminButton
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditPerson(member.id);
                      }}
                    >
                      Editar
                    </AdminButton>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className={cn(LABEL_CLASS, "flex items-center gap-2")}>
          <ToneIcon icon={Login03Icon} tone="teal" size="card" />
          Historial de accesos del equipo
        </h3>
        <AuthLogList companyId={companyId} />
      </div>
    </div>
  );
}
