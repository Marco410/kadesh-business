"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { ROLE_LABELS } from "../../../constants";
import { ToneIcon } from "kadesh/components/app-shell";
import { Shield01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import {
  AdminButton,
  AdminDrawer,
  adminLabelClass,
  adminSelectClass,
  adminTextareaClass,
  formatPersonName,
  surfaceClass,
} from "../../../ui";
import { LABEL_CLASS } from "../../clientsStyles";
import type { AdminCompanyProfile } from "../../clients-queries";
import {
  ADMIN_REVOKE_SESSIONS_MUTATION,
  ADMIN_SET_COMPANY_SUSPENSION_MUTATION,
  ADMIN_TRANSFER_OWNERSHIP_MUTATION,
  type AdminOpsActionResult,
} from "../../ops-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

type Mode = "suspend" | "reactivate" | "revoke" | "transfer" | null;

const MIN_REASON = 5;


/**
 * Acceso de la empresa: suspender o reactivar (nadie del equipo entra), cerrar las sesiones
 * del equipo y transferir la propiedad. Todo pide confirmación y queda en Actividad.
 */
export default function CompanyControl({
  company,
  onChanged,
}: {
  company: AdminCompanyProfile;
  onChanged: () => void;
}) {
  const [mode, setMode] = useState<Mode>(null);
  const [reason, setReason] = useState("");
  const [newOwnerId, setNewOwnerId] = useState("");
  const [removeOtherAdmins, setRemoveOtherAdmins] = useState(false);
  const [setSuspension, { loading: suspending }] = useMutation<{
    adminSetCompanySuspension: AdminOpsActionResult;
  }>(ADMIN_SET_COMPANY_SUSPENSION_MUTATION);
  const [revoke, { loading: revoking }] = useMutation<{ adminRevokeSessions: AdminOpsActionResult }>(
    ADMIN_REVOKE_SESSIONS_MUTATION,
  );
  const [transfer, { loading: transferring }] = useMutation<{
    adminTransferCompanyOwnership: AdminOpsActionResult;
  }>(ADMIN_TRANSFER_OWNERSHIP_MUTATION);

  const suspended = Boolean(company.suspendedAt);
  const busy = suspending || revoking || transferring;
  const owners = company.users.filter((user) => !user.suspendedAt);

  const close = () => {
    setMode(null);
    setReason("");
    setNewOwnerId("");
    setRemoveOtherAdmins(false);
  };

  const finish = (outcome: AdminOpsActionResult | undefined, fallback: string) => {
    if (!outcome?.success) {
      sileo.error({ title: outcome?.message ?? fallback });
      return;
    }
    sileo.success({ title: outcome.message });
    close();
    onChanged();
  };

  const run = async () => {
    try {
      if (mode === "suspend" || mode === "reactivate") {
        const { data } = await setSuspension({
          variables: { companyId: company.id, suspended: mode === "suspend", reason: reason.trim() || null },
        });
        finish(data?.adminSetCompanySuspension, "No se pudo cambiar el acceso");
      } else if (mode === "revoke") {
        const { data } = await revoke({ variables: { companyId: company.id } });
        finish(data?.adminRevokeSessions, "No se pudieron cerrar las sesiones");
      } else if (mode === "transfer") {
        const { data } = await transfer({
          variables: { companyId: company.id, newOwnerId, removeOtherAdmins },
        });
        finish(data?.adminTransferCompanyOwnership, "No se pudo transferir la propiedad");
      }
    } catch (error) {
      sileo.error({ title: adminErrorText(error, "No se pudo completar") });
    }
  };

  const canConfirm =
    mode === "suspend"
      ? reason.trim().length >= MIN_REASON
      : mode === "transfer"
        ? Boolean(newOwnerId)
        : true;

  const titles: Record<Exclude<Mode, null>, string> = {
    suspend: "Suspender acceso",
    reactivate: "Reactivar acceso",
    revoke: "Cerrar sesiones del equipo",
    transfer: "Transferir propiedad",
  };

  return (
    // Brand v2: its own card, apart from the profile, so risky actions never sit next to «Ajustar plan».
    <section aria-label="Zona de control" className={cn(surfaceClass, "flex flex-col gap-3 p-4 sm:p-5")}>
      <h3 className={cn(LABEL_CLASS, "flex items-center gap-2")}>
        <ToneIcon icon={Shield01Icon} tone="red" size="card" />
        Zona de control
      </h3>
      <p className="-mt-1 text-xs text-dash-muted">Acceso de la cuenta</p>
      {suspended ? (
        <div className="rounded-[14px] bg-tint-red px-3 py-2.5 text-xs text-tint-red-fg">
          <p className="font-semibold">
            Suspendida desde el {formatDateShort(company.suspendedAt, false)}
          </p>
          {company.suspendedReason ? <p className="mt-0.5">{company.suspendedReason}</p> : null}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        <AdminButton
          variant={suspended ? "outline" : "danger-outline"}
          size="sm"
          className="w-full"
          onClick={() => setMode(suspended ? "reactivate" : "suspend")}
        >
          {suspended ? "Reactivar acceso" : "Suspender acceso"}
        </AdminButton>
        <AdminButton variant="danger-outline" size="sm" className="w-full" onClick={() => setMode("revoke")}>
          Cerrar sesiones del equipo
        </AdminButton>
        <AdminButton variant="outline" size="sm" className="w-full" onClick={() => setMode("transfer")}>
          Transferir propiedad
        </AdminButton>
      </div>

      <AdminDrawer
        open={mode !== null}
        onClose={close}
        ariaLabel={mode ? titles[mode] : "Acceso de la cuenta"}
        title={mode ? titles[mode] : ""}
        subtitle={company.name}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canConfirm && !busy) void run();
          }}
          className="flex flex-col gap-4"
        >
          {mode === "suspend" ? (
            <>
              <p className="text-sm text-dash-muted">
                Nadie del equipo podrá entrar y se cierran las sesiones abiertas. Al iniciar sesión
                verán un aviso para escribir a Kadesh. Sus datos no se borran y el cobro en Stripe
                sigue igual: si hay que cancelarlo, hazlo aparte.
              </p>
              <label className="flex flex-col">
                <span className={adminLabelClass}>
                  Motivo (interno, mínimo {MIN_REASON} letras)
                </span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  maxLength={500}
                  className={adminTextareaClass}
                  placeholder="Ej.: Pago rechazado tres veces y sin respuesta."
                />
              </label>
            </>
          ) : null}
          {mode === "reactivate" ? (
            <p className="text-sm text-dash-muted">
              El equipo podrá volver a iniciar sesión. Tendrán que entrar de nuevo: sus sesiones
              anteriores se cerraron al suspender.
            </p>
          ) : null}
          {mode === "revoke" ? (
            <p className="text-sm text-dash-muted">
              Todas las personas de {company.name} tendrán que volver a iniciar sesión en todos
              sus dispositivos. Úsalo si sospechas que alguien compartió su cuenta o perdió un
              equipo.
            </p>
          ) : null}
          {mode === "transfer" ? (
            <>
              <p className="text-sm text-dash-muted">
                La persona elegida queda como administradora de la empresa. La facturación no
                cambia: la tarjeta y el cliente de Stripe siguen siendo de quien pagó.
              </p>
              <label className="flex flex-col">
                <span className={adminLabelClass}>Nuevo dueño</span>
                <select
                  value={newOwnerId}
                  onChange={(e) => setNewOwnerId(e.target.value)}
                  className={adminSelectClass}
                >
                  <option value="">Elige a alguien del equipo</option>
                  {owners.map((user) => (
                    <option key={user.id} value={user.id}>
                      {formatPersonName(user.name, user.lastName)} ·{" "}
                      {user.roles.map((role) => ROLE_LABELS[role.name] ?? role.name).join(", ") || "sin rol"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="inline-flex min-h-11 items-center gap-2 text-sm text-dash-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeOtherAdmins}
                  onChange={(e) => setRemoveOtherAdmins(e.target.checked)}
                  className="h-4 w-4 accent-dash-ink"
                />
                Quitar el rol de administrador a los demás
              </label>
            </>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AdminButton variant="outline" onClick={close}>
              Cancelar
            </AdminButton>
            <AdminButton
              type="submit"
              variant={mode === "suspend" ? "danger" : "dark"}
              disabled={!canConfirm || busy}
            >
              {mode ? titles[mode] : "Confirmar"}
            </AdminButton>
          </div>
        </form>
      </AdminDrawer>
    </section>
  );
}
