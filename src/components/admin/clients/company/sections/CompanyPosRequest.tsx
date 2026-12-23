"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { Copy01Icon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "kadesh/components/admin/errors";
import { AdminButton, AdminDefinitionList, AdminSectionCard, AdminStatusBadge } from "../../../ui";
import { START_COMPANY_POS_REVIEW_MUTATION, type AdminCompanyPosPortal } from "../../clients-queries";

/**
 * The store's request to turn on Servicios y recargas, sent from its POS. The store sees the same
 * progress: sent, being processed, active. It activates by saving the portal sign-in below.
 */
export default function CompanyPosRequest({
  companyId,
  portal,
}: {
  companyId: string;
  portal: AdminCompanyPosPortal | null;
}) {
  const [errorText, setErrorText] = useState<string | null>(null);
  const [startReview, { loading }] = useMutation(START_COMPANY_POS_REVIEW_MUTATION, {
    variables: { companyId },
    refetchQueries: ["AdminCompanyPosPortal"],
    awaitRefetchQueries: true,
  });

  const requested = !!portal?.requestedAt;
  const badge = portal?.activatedAt
    ? { label: "Activa", tone: "ok" as const }
    : !requested
      ? { label: "Sin solicitud", tone: "neutral" as const }
      : portal?.reviewStartedAt
        ? { label: "En trámite", tone: "warning" as const }
        : { label: "Nueva", tone: "accent" as const };

  async function start() {
    setErrorText(null);
    try {
      await startReview();
      sileo.success({ title: "La tienda ya la ve en trámite" });
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar."));
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Nombre: ${portal?.requestName ?? ""}\nCorreo: ${portal?.requestEmail ?? ""}`);
      sileo.success({ title: "Datos copiados" });
    } catch {
      sileo.error({ title: "No se pudo copiar" });
    }
  }

  return (
    <AdminSectionCard
      title="Solicitud de servicios y recargas"
      description="La manda el dueño o un gerente desde su POS. Ve ahí mismo el avance."
      action={<AdminStatusBadge label={badge.label} tone={badge.tone} />}
    >
      {requested ? (
        <div className="space-y-4">
          <AdminDefinitionList
            columns={2}
            items={[
              { label: "Nombre completo", value: portal?.requestName || "—" },
              { label: "Correo de su cuenta", value: portal?.requestEmail || "—" },
              { label: "Enviada", value: formatDateShort(portal?.requestedAt ?? null, false) },
              portal?.activatedAt
                ? { label: "Activa desde", value: formatDateShort(portal.activatedAt, false) }
                : {
                    label: "En trámite desde",
                    value: portal?.reviewStartedAt ? formatDateShort(portal.reviewStartedAt, false) : "Sin empezar",
                  },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            {!portal?.activatedAt && !portal?.reviewStartedAt ? (
              <AdminButton variant="dark" size="sm" disabled={loading} onClick={() => void start()}>
                {loading ? "Guardando…" : "Marcar en trámite"}
              </AdminButton>
            ) : null}
            <AdminButton variant="outline" size="sm" icon={Copy01Icon} onClick={() => void copy()}>
              Copiar datos
            </AdminButton>
            {errorText ? (
              <span role="alert" className="text-sm text-tint-red-fg">
                {errorText}
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="text-sm text-dash-muted">
          {portal?.activatedAt
            ? `Se activó el ${formatDateShort(portal.activatedAt, false)} sin solicitud.`
            : "Esta tienda aún no la pide. Puedes activarla de todos modos guardando su acceso al portal."}
        </p>
      )}
    </AdminSectionCard>
  );
}
