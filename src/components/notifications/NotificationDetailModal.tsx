"use client";

import Link from "next/link";
import { ArrowRight01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { formatDateShort } from "kadesh/utils/format-date";
import { AdminDefinitionList, AdminModal, adminButtonClass } from "kadesh/components/admin/ui";
import { NOTIFICATION_TYPE } from "./constants";
import { readDiagnosisMetadata, type NotificationItem } from "./queries";

/**
 * Detail of a notice opened from the bell: a diagnosis request from /servicios (with its data and
 * the links to the lead and to WhatsApp), or any notice that has no section to go to.
 * Loaded with `next/dynamic` from the bell so the admin UI stays out of the site bundle.
 */
export default function NotificationDetailModal({
  item,
  onClose,
}: {
  item: NotificationItem | null;
  onClose: () => void;
}) {
  return (
    <AdminModal
      open={item !== null}
      onClose={onClose}
      ariaLabel={item?.title ?? "Notificación"}
      title={item?.title ?? ""}
      subtitle={item ? formatDateShort(item.createdAt) : null}
      footer={item ? <DetailFooter item={item} onClose={onClose} /> : null}
    >
      {item ? <DetailBody item={item} /> : null}
    </AdminModal>
  );
}

function DetailBody({ item }: { item: NotificationItem }) {
  const diagnosis =
    item.type === NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED ? readDiagnosisMetadata(item.metadata) : null;

  if (!diagnosis) {
    return (
      <div className="space-y-3 text-[15px] text-dash-soft">
        <p className="whitespace-pre-line">{item.body || "Este aviso no tiene más detalles."}</p>
        {item.type === NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED ? (
          <p className="text-sm text-dash-muted">
            Este aviso es anterior a que la campana guardara los datos de la solicitud. Revisa el correo
            que llegó con ella{item.url ? " o abre el lead" : ""}.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AdminDefinitionList
        columns={2}
        items={[
          { label: "Nombre", value: diagnosis.name },
          { label: "Negocio", value: diagnosis.business },
          { label: "WhatsApp", value: diagnosis.whatsapp },
          { label: "Correo", value: diagnosis.email || "—" },
          { label: "Tipo de proyecto", value: diagnosis.projectType },
          { label: "Presupuesto", value: diagnosis.budget },
        ]}
      />
      <div>
        <p className="text-[12px] font-medium text-dash-muted">Qué quiere resolver</p>
        <p className="mt-1 whitespace-pre-line break-words text-[15px] text-dash-ink">{diagnosis.goal}</p>
      </div>
      <p className="text-sm text-dash-muted">
        {item.url
          ? diagnosis.reusedLead
            ? "El lead ya existía (mismo WhatsApp): se le agregó una actividad."
            : "Se guardó como lead en el espacio «Servicios de desarrollo»."
          : "No se guardó como lead: quedó en los mensajes de contacto."}
      </p>
    </div>
  );
}

function DetailFooter({ item, onClose }: { item: NotificationItem; onClose: () => void }) {
  const diagnosis =
    item.type === NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED ? readDiagnosisMetadata(item.metadata) : null;
  const whatsappDigits = diagnosis?.whatsappDigits;
  const leadUrl = item.url && item.url.startsWith("/") ? item.url : null;

  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button type="button" onClick={onClose} className={adminButtonClass({ variant: "ghost" })}>
        Cerrar
      </button>
      {whatsappDigits ? (
        <a
          href={`https://wa.me/${whatsappDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          className={adminButtonClass({ variant: "outline" })}
        >
          <HugeiconsIcon icon={WhatsappIcon} size={18} />
          Escribir por WhatsApp
        </a>
      ) : null}
      {leadUrl ? (
        <Link href={leadUrl} onClick={onClose} className={adminButtonClass({ variant: "primary" })}>
          Abrir el lead
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
        </Link>
      ) : null}
    </div>
  );
}
