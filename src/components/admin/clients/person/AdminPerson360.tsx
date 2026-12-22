"use client";

import { useEffect } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { TRACK_EVENT, trackActivity } from "kadesh/utils/activity";
import { ROLE_LABELS } from "../../constants";
import { useAdminNavigation } from "../../hooks/useAdminNavigation";
import {
  AdminAvatar,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "../../ui";
import {
  ADMIN_PERSON_HEADER_QUERY,
  type AdminPersonHeaderResponse,
} from "../clients-queries";
import PersonPanels from "./PersonPanels";
import { LABEL_CLASS, MONO_META_CLASS, NAME_BUTTON_CLASS, NEUTRAL_PILL_CLASS, tonePill } from "../clientsStyles";

/**
 * Ficha de una persona sin empresa (cuentas Pet o que aún no crean negocio).
 * Si tiene empresa, la entrada correcta es el 360 de su empresa.
 */
export default function AdminPerson360({ userId }: { userId: string }) {
  const { setParams, openPerson } = useAdminNavigation();
  const { data, loading, error } = useQuery<AdminPersonHeaderResponse>(
    ADMIN_PERSON_HEADER_QUERY,
    { variables: { id: userId }, fetchPolicy: "cache-and-network" },
  );
  const person = data?.user;

  useEffect(() => {
    trackActivity(TRACK_EVENT.ADMIN_VIEWED_PERSON, { entityType: "User", entityId: userId });
  }, [userId]);

  const back = () =>
    setParams({ usuario: null, empresa: null, persona: null, detalle: null, sub: null }, "push");

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={back}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 self-start rounded-full pr-2 text-sm font-medium text-dash-muted transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
        Clientes
      </button>

      {error ? (
        <AdminErrorState message="No se pudo cargar a la persona." />
      ) : loading && !person ? (
        <AdminLoadingRows rows={3} />
      ) : !person ? (
        <AdminEmptyState
          title="No se encontró a la persona"
          description="Puede que la hayan borrado o el enlace esté mal."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          <aside className={cn(surfaceClass, "p-4 sm:p-5 lg:sticky lg:top-24")}>
            <div className="flex items-start gap-3.5">
              <AdminAvatar name={person.name} lastName={person.lastName} size={64} />
              <div className="min-w-0 pt-1">
                <h2 className="font-k-display text-[1.45rem] font-bold leading-tight tracking-[-0.03em] text-dash-ink [overflow-wrap:anywhere]">
                  {formatPersonName(person.name, person.lastName, person.secondLastName)}
                </h2>
                <p className={cn(MONO_META_CLASS, "mt-1 break-all")}>
                  {person.email ?? "Sin correo"}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {person.roles.map((r) => (
                <AdminStatusBadge
                  key={r.name}
                  label={ROLE_LABELS[r.name] ?? r.name}
                  className={r.name === "admin" ? tonePill("violet") : NEUTRAL_PILL_CLASS}
                />
              ))}
              {person.verified ? <AdminStatusBadge label="Verificada" tone="ok" /> : null}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[14px] border border-dash-line p-3.5 text-sm lg:grid-cols-1">
              <div className="min-w-0">
                <dt className={LABEL_CLASS}>Empresa</dt>
                <dd className="mt-1 text-dash-ink">
                  {person.company ? (
                    <button
                      type="button"
                      onClick={() => openPerson(person.id, person.company?.id)}
                      className={NAME_BUTTON_CLASS}
                    >
                      {person.company.name}
                    </button>
                  ) : (
                    "Sin empresa"
                  )}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className={LABEL_CLASS}>Alta</dt>
                <dd className="mt-1 text-dash-ink">{formatDateShort(person.createdAt, false)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={LABEL_CLASS}>Último acceso</dt>
                <dd className="mt-1 text-dash-ink">
                  {person.lastLoginAt ? formatDate(person.lastLoginAt) : "Nunca"}
                </dd>
              </div>
              {person.phone ? (
                <div className="min-w-0">
                  <dt className={LABEL_CLASS}>Teléfono</dt>
                  <dd className="mt-1 font-k-mono text-[0.8rem] text-dash-ink">{person.phone}</dd>
                </div>
              ) : null}
            </dl>
          </aside>
          <div className="min-w-0">
            <PersonPanels userId={person.id} />
          </div>
        </div>
      )}
    </div>
  );
}
