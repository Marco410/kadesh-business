"use client";

import { useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { beginImpersonation } from "kadesh/components/impersonation";
import { formatDateShort } from "kadesh/utils/format-date";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Delete02Icon,
  Download01Icon,
  Logout03Icon,
  Shield01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  AdminButton,
  AdminErrorState,
  AdminLoadingRows,
  adminInputClass,
  formatPersonName,
  surfaceClass,
} from "../../ui";
import { LABEL_CLASS } from "../clientsStyles";
import {
  ADMIN_ANONYMIZE_USER_MUTATION,
  ADMIN_EXPORT_PERSON_DATA_MUTATION,
  ADMIN_PERSON_CONTROL_QUERY,
  ADMIN_REVOKE_SESSIONS_MUTATION,
  ADMIN_SET_USER_SUSPENSION_MUTATION,
  ADMIN_START_IMPERSONATION_MUTATION,
  type AdminImpersonationResult,
  type AdminOpsActionResult,
  type AdminPersonControlResponse,
} from "../ops-queries";
import { adminErrorText } from "../../errors";
import { useConfirm } from "kadesh/components/shared";

const MIN_REASON = 5;
/**
 * One action of the control tab (brand v2): 20px card, title in Inter Tight with a 22px tone tile.
 * `danger` (irreversible: anonymize) gets a red border so it reads apart from the rest.
 */
function Block({
  title,
  description,
  danger = false,
  icon,
  tone,
  children,
}: {
  title: string;
  description: string;
  danger?: boolean;
  icon: IconSvgElement;
  tone: AppTone;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-[20px] border-[1.5px] bg-dash-surface p-4 sm:p-5",
        danger ? "border-tint-red-fg/45" : "border-dash-line",
      )}
    >
      <h4
        className={cn(
          "flex items-center gap-2 font-k-display text-[0.95rem] font-semibold tracking-[-0.01em]",
          danger ? "text-tint-red-fg" : "text-dash-ink",
        )}
      >
        <ToneIcon icon={icon} tone={tone} size="card" />
        {title}
      </h4>
      <p className="mt-1.5 text-[13px] leading-snug text-dash-muted">{description}</p>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

const fieldClass = adminInputClass;

function slug(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function download(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Acceso de una persona: ver el panel como ella (solo lectura), suspender, cerrar sesiones y
 * derechos ARCO (exportar y anonimizar). Nada de esto aplica al equipo de Kadesh.
 */
export default function PersonControl({ userId }: { userId: string }) {
  const [confirm, confirmDialog] = useConfirm();
  const { data, loading, error, refetch } = useQuery<AdminPersonControlResponse>(
    ADMIN_PERSON_CONTROL_QUERY,
    { variables: { id: userId }, fetchPolicy: "network-only" },
  );
  const [viewReason, setViewReason] = useState("");
  const [suspendReason, setSuspendReason] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [anonymizeReason, setAnonymizeReason] = useState("");

  const [startImpersonation, { loading: starting }] = useMutation<{
    adminStartImpersonation: AdminImpersonationResult;
  }>(ADMIN_START_IMPERSONATION_MUTATION);
  const [setSuspension, { loading: suspending }] = useMutation<{
    adminSetUserSuspension: AdminOpsActionResult;
  }>(ADMIN_SET_USER_SUSPENSION_MUTATION);
  const [revoke, { loading: revoking }] = useMutation<{ adminRevokeSessions: AdminOpsActionResult }>(
    ADMIN_REVOKE_SESSIONS_MUTATION,
  );
  const [exportData, { loading: exporting }] = useMutation<{ adminExportPersonData: unknown }>(
    ADMIN_EXPORT_PERSON_DATA_MUTATION,
  );
  const [anonymize, { loading: anonymizing }] = useMutation<{ adminAnonymizeUser: AdminOpsActionResult }>(
    ADMIN_ANONYMIZE_USER_MUTATION,
  );

  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar el control de la cuenta.")} />;
  const person = data?.user;
  if (loading && !person) return <AdminLoadingRows rows={4} />;
  if (!person) return <AdminErrorState message="No se encontró a la persona." />;

  const name = formatPersonName(person.name, person.lastName);
  const isKadesh = person.roles.some((role) => role.name === "admin");

  const report = async (outcome: AdminOpsActionResult | undefined, fallback: string) => {
    if (!outcome?.success) {
      sileo.error({ title: outcome?.message ?? fallback });
      return false;
    }
    sileo.success({ title: outcome.message });
    await refetch();
    return true;
  };

  const viewAs = async () => {
    try {
      const { data: result } = await startImpersonation({
        variables: { userId, reason: viewReason.trim() },
      });
      const outcome = result?.adminStartImpersonation;
      if (!outcome?.success || !outcome.token || !outcome.expiresAt) {
        sileo.error({ title: outcome?.message ?? "No se pudo entrar como esta persona" });
        return;
      }
      beginImpersonation(outcome.token, {
        userName: name,
        companyName: outcome.companyName,
        expiresAt: outcome.expiresAt,
        returnUrl: window.location.href,
      });
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo entrar como esta persona") });
    }
  };

  const toggleSuspension = async () => {
    try {
      const suspended = !person.suspendedAt;
      const { data: result } = await setSuspension({
        variables: { userId, suspended, reason: suspendReason.trim() || null },
      });
      if (await report(result?.adminSetUserSuspension, "No se pudo cambiar el acceso")) setSuspendReason("");
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo cambiar el acceso") });
    }
  };

  const revokeSessions = async () => {
    const confirmed = await confirm({
      title: "Cerrar sesiones",
      message: `¿Cerrar todas las sesiones de ${name}? Tendrá que volver a iniciar sesión.`,
      confirmText: "Cerrar sesiones",
    });
    if (!confirmed) return;
    try {
      const { data: result } = await revoke({ variables: { userId } });
      await report(result?.adminRevokeSessions, "No se pudieron cerrar las sesiones");
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudieron cerrar las sesiones") });
    }
  };

  const exportPersonData = async () => {
    try {
      const { data: result } = await exportData({ variables: { userId } });
      if (!result?.adminExportPersonData) throw new Error("Sin datos");
      download(`datos-personales-${slug(name) || "persona"}-${new Date().toISOString().slice(0, 10)}.json`, result.adminExportPersonData);
      sileo.success({ title: "Archivo descargado" });
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudieron exportar los datos") });
    }
  };

  const anonymizeAccount = async () => {
    const confirmed = await confirm({
      title: "Anonimizar cuenta",
      message: `¿Anonimizar la cuenta de ${name}? Se borran sus datos personales y no se puede deshacer.`,
      confirmText: "Anonimizar",
    });
    if (!confirmed) return;
    try {
      const { data: result } = await anonymize({
        variables: { userId, confirmEmail: confirmEmail.trim(), reason: anonymizeReason.trim() },
      });
      if (await report(result?.adminAnonymizeUser, "No se pudo anonimizar la cuenta")) {
        setConfirmEmail("");
        setAnonymizeReason("");
      }
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo anonimizar la cuenta") });
    }
  };

  if (person.anonymizedAt) {
    return (
      <p className={cn(surfaceClass, "px-5 py-4 text-sm text-dash-muted")}>
        Cuenta anonimizada el {formatDateShort(person.anonymizedAt, false)}: sus datos personales se
        borraron y ya no puede entrar.
      </p>
    );
  }

  if (isKadesh) {
    return (
      <p className={cn(surfaceClass, "px-5 py-4 text-sm text-dash-muted")}>
        {name} es del equipo de Kadesh: no se puede suspender, ver como ni anonimizar desde aquí.
      </p>
    );
  }

  const companySuspended = Boolean(person.company?.suspendedAt);

  return (
    <>
    <div className="flex flex-col gap-4">
      {person.suspendedAt || companySuspended ? (
        <div className="rounded-[14px] bg-tint-red px-4 py-3 text-sm text-tint-red-fg">
          <p className="font-semibold">
            {person.suspendedAt
              ? `Acceso suspendido desde el ${formatDateShort(person.suspendedAt, false)}`
              : `Su empresa (${person.company?.name}) está suspendida`}
          </p>
          {person.suspendedReason ? <p className="mt-0.5">{person.suspendedReason}</p> : null}
        </div>
      ) : null}

      <Block
        icon={ViewIcon}
        tone="violet"
        title="Ver el panel como esta persona"
        description="Ves exactamente lo que ve, sin poder cambiar nada, durante una hora. Queda registrado con el motivo."
      >
        <div className="flex flex-col gap-2">
          <input
            value={viewReason}
            onChange={(e) => setViewReason(e.target.value)}
            maxLength={500}
            placeholder="Motivo: p. ej. dice que no ve sus leads de ayer"
            className={fieldClass}
            aria-label="Motivo para ver el panel como esta persona"
          />
          <AdminButton
            variant="dark"
            onClick={viewAs}
            disabled={starting || viewReason.trim().length < MIN_REASON || Boolean(person.suspendedAt) || companySuspended}
            className="sm:self-start"
          >
            Ver como {person.name || "esta persona"}
          </AdminButton>
        </div>
      </Block>

      <div className="flex items-center gap-2 pt-2">
        <ToneIcon icon={Shield01Icon} tone="red" size="card" />
        <h3 className={LABEL_CLASS}>Zona de control</h3>
      </div>

      <Block
        icon={Shield01Icon}
        tone={person.suspendedAt ? "green" : "red"}
        title={person.suspendedAt ? "Reactivar acceso" : "Suspender acceso"}
        description={
          person.suspendedAt
            ? "Podrá volver a iniciar sesión."
            : "No podrá entrar y se cierran sus sesiones abiertas. Sus datos no se borran."
        }
      >
        <div className="flex flex-col gap-2">
          {!person.suspendedAt ? (
            <input
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              maxLength={500}
              placeholder={`Motivo interno (mínimo ${MIN_REASON} letras)`}
              className={fieldClass}
              aria-label="Motivo de la suspensión"
            />
          ) : null}
          <AdminButton
            variant={person.suspendedAt ? "outline" : "danger-outline"}
            onClick={toggleSuspension}
            disabled={suspending || (!person.suspendedAt && suspendReason.trim().length < MIN_REASON)}
            className="sm:self-start"
          >
            {person.suspendedAt ? "Reactivar acceso" : "Suspender acceso"}
          </AdminButton>
        </div>
      </Block>

      <Block
        icon={Logout03Icon}
        tone="amber"
        title="Cerrar sus sesiones"
        description="Tendrá que volver a iniciar sesión en todos sus dispositivos (útil si compartió su cuenta o perdió un equipo)."
      >
        <AdminButton variant="danger-outline" onClick={revokeSessions} disabled={revoking}>
          Cerrar sesiones
        </AdminButton>
      </Block>

      <Block
        icon={Download01Icon}
        tone="teal"
        title="Exportar sus datos (ARCO)"
        description="Descarga un archivo con todo lo que Kadesh guarda de esta persona, para entregárselo si lo pide. Los datos bancarios salen enmascarados."
      >
        <AdminButton variant="outline" icon={Download01Icon} onClick={exportPersonData} disabled={exporting}>
          {exporting ? "Preparando…" : "Descargar sus datos"}
        </AdminButton>
      </Block>

      <Block
        danger
        icon={Delete02Icon}
        tone="red"
        title="Anonimizar la cuenta (ARCO)"
        description="Borra su nombre, correo, teléfono, foto y datos bancarios, y la deja sin acceso. Lo que hizo en el CRM de su empresa se conserva como «Usuario eliminado». No se puede deshacer."
      >
        <div className="flex flex-col gap-2">
          <input
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            placeholder={`Escribe su correo para confirmar: ${person.email ?? ""}`}
            className={fieldClass}
            aria-label="Correo de la cuenta para confirmar"
            autoComplete="off"
          />
          <input
            value={anonymizeReason}
            onChange={(e) => setAnonymizeReason(e.target.value)}
            maxLength={500}
            placeholder="Motivo (sin datos personales): p. ej. lo pidió por correo el 11 oct"
            className={fieldClass}
            aria-label="Motivo de la anonimización"
          />
          <AdminButton
            variant="danger"
            onClick={anonymizeAccount}
            disabled={
              anonymizing ||
              anonymizeReason.trim().length < MIN_REASON ||
              confirmEmail.trim().toLowerCase() !== (person.email ?? "").trim().toLowerCase()
            }
            className="sm:self-start"
          >
            Anonimizar cuenta
          </AdminButton>
        </div>
      </Block>
    </div>
      {confirmDialog}
    </>
  );
}
