"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { formatDate } from "kadesh/utils/format-date";
import { ROLE_LABELS } from "../../constants";
import { AdminAvatar, AdminButton, AdminStatusBadge, formatPersonName } from "../../ui";
import { LABEL_CLASS, MONO_META_CLASS, NEUTRAL_PILL_CLASS } from "../clientsStyles";
import type { AdminCompanyMember, AdminTeamMemberStats } from "../clients-queries";

/**
 * La persona que se abrió desde Personas (o desde el equipo) queda en foco arriba del 360:
 * se ve quién es y qué ha hecho sin perder el contexto de su empresa.
 */
export default function PersonFocusBanner({
  person,
  stats,
  days,
  onEdit,
  onShowActivity,
  onClear,
}: {
  person: AdminCompanyMember;
  stats: AdminTeamMemberStats | null;
  days: number;
  onEdit: () => void;
  onShowActivity: () => void;
  onClear: () => void;
}) {
  return (
    // Brand v2: ink border marks the focus (no orange); violet tile = the Personas tone.
    <section
      aria-label="Persona en foco"
      className="rounded-[20px] border-[1.5px] border-dash-ink bg-dash-surface p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <AdminAvatar name={person.name} lastName={person.lastName} size={48} />
        <div className="min-w-0 flex-1">
          <p className={cn(LABEL_CLASS, "mb-1 flex items-center gap-1.5")}>
            <ToneIcon icon={ViewIcon} tone="violet" size="card" />
            En foco
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="font-k-display text-lg font-bold tracking-[-0.02em] text-dash-ink">
              {formatPersonName(person.name, person.lastName, person.secondLastName)}
            </p>
            {person.roles.map((r) => (
              <AdminStatusBadge key={r.name} label={ROLE_LABELS[r.name] ?? r.name} className={NEUTRAL_PILL_CLASS} />
            ))}
          </div>
          <p className={cn(MONO_META_CLASS, "mt-0.5 break-all")}>
            {person.email ?? "Sin correo"}
            {person.phone ? ` · ${person.phone}` : ""}
          </p>
          <p className="mt-2 text-xs text-dash-muted">
            {person.lastLoginAt
              ? `Último acceso: ${formatDate(person.lastLoginAt)}`
              : "Nunca ha entrado"}
            {stats ? ` · ${stats.logins} acceso${stats.logins === 1 ? "" : "s"} en ${days} días` : ""}
            {stats?.failedLogins ? (
              <span className="font-semibold text-tint-red-fg">
                {` · ${stats.failedLogins} fallido${stats.failedLogins === 1 ? "" : "s"}`}
              </span>
            ) : null}
            {stats?.lastActivityAt ? ` · Última acción: ${formatDate(stats.lastActivityAt)}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <AdminButton variant="dark" size="sm" onClick={onEdit}>
              Editar persona
            </AdminButton>
            <AdminButton variant="outline" size="sm" onClick={onShowActivity}>
              Ver su actividad
            </AdminButton>
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Quitar a la persona del foco"
          className={cn(
            "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink",
            FOCUS_RING_CLASS,
          )}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>
      </div>
    </section>
  );
}
