"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import { ADMIN_TABS } from "../constants";
import {
  AdminButton,
  AdminDrawer,
  AdminStatStrip,
  AdminStatTile,
  adminButtonClass,
  adminInputClass,
  adminLabelClass,
  formatPersonName,
} from "../ui";
import {
  ADMIN_UPDATE_ZONE_ALERTS_MUTATION,
  type AdminUpdateZoneAlertsResponse,
  type AdminZoneAlertRow,
} from "./queries";
import { ZONE_WHATSAPP, formatPoint, mapsUrl, parseLatLng } from "./constants";
import { adminErrorText } from "../errors";
import { useConfirm } from "kadesh/components/shared";
import { ToneIcon } from "kadesh/components/app-shell";
import { MapsLocation01Icon } from "@hugeicons/core-free-icons";
import { CHANNEL_STYLE, statusPill } from "./notificationStyles";
import { LABEL_CLASS, QUIET_LINK_CLASS } from "../clients/clientsStyles";

/**
 * Administrar las alertas de zona de una persona: encenderlas o apagarlas, mover el centro de su
 * zona, cambiar el radio y apagarle el WhatsApp. Encender su WhatsApp no se puede desde aquí: a un
 * usuario Meta le pide que lo acepte él mismo (en /notificaciones de Kadesh Pet).
 */
export default function ZoneAlertEditorDrawer({
  row,
  onClose,
  onSaved,
}: {
  row: AdminZoneAlertRow | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const name = row ? formatPersonName(row.name, row.lastName) : "";
  return (
    <AdminDrawer
      open={Boolean(row)}
      onClose={onClose}
      ariaLabel={`Alertas de zona de ${name}`}
      title={name}
      subtitle={row ? [row.email, row.phone].filter(Boolean).join(" · ") : undefined}
    >
      {row ? (
        // La key vuelve a montar el formulario con los datos nuevos al guardar o cambiar de persona.
        <ZoneAlertForm
          key={`${row.id}|${row.lat}|${row.lng}|${row.radiusKm}|${row.enabled}|${row.whatsapp}`}
          row={row}
          name={name}
          onSaved={onSaved}
        />
      ) : null}
    </AdminDrawer>
  );
}

function ZoneAlertForm({ row, name, onSaved }: { row: AdminZoneAlertRow; name: string; onSaved: () => void }) {
  const [confirm, confirmDialog] = useConfirm();
  const [point, setPoint] = useState(() => formatPoint(row.lat, row.lng));
  const [radius, setRadius] = useState(row.radiusKm ?? 5);
  const [update, { loading }] = useMutation<AdminUpdateZoneAlertsResponse>(ADMIN_UPDATE_ZONE_ALERTS_MUTATION);

  const parsed = parseLatLng(point);
  const pointChanged = parsed !== null && formatPoint(parsed.lat, parsed.lng) !== formatPoint(row.lat, row.lng);
  const radiusChanged = radius !== (row.radiusKm ?? 5);
  const whatsapp = ZONE_WHATSAPP[row.whatsapp];

  const save = async (extra: { enabled?: boolean; disableWhatsapp?: boolean } = {}) => {
    try {
      const { data } = await update({
        variables: {
          userId: row.id,
          ...(pointChanged && parsed ? { lat: parsed.lat, lng: parsed.lng } : {}),
          ...(radiusChanged ? { radiusKm: radius } : {}),
          ...extra,
        },
      });
      const outcome = data?.adminUpdateZoneAlerts;
      if (outcome?.success) {
        sileo.success({ title: outcome.message });
        onSaved();
      } else {
        sileo.error({ title: "No se guardó", description: outcome?.message });
      }
    } catch (err) {
      sileo.error({ title: "No se guardó", description: adminErrorText(err, "Intenta de nuevo.") });
    }
  };

  return (
    <>
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className={statusPill(row.enabled ? "green" : "gray")}>
          {row.enabled ? "Alertas activas" : "Alertas apagadas"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ToneIcon icon={CHANNEL_STYLE.push.icon} tone={CHANNEL_STYLE.push.tone} size="card" />
          <span className={statusPill(row.pushDevices ? "green" : "gray")}>
            {row.pushDevices ? `App: ${row.pushDevices} disp.` : "Sin app"}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ToneIcon icon={CHANNEL_STYLE.whatsapp.icon} tone={CHANNEL_STYLE.whatsapp.tone} size="card" />
          <span className={statusPill(whatsapp.tone)}>{whatsapp.label}</span>
        </span>
      </div>

      <AdminStatStrip inset columns="grid-cols-2">
        <AdminStatTile bare label="Alertas recibidas (30 días)" value={row.alerts30d.toLocaleString("es-MX")} />
        <AdminStatTile
          bare
          label="Última alerta"
          value={
            <span className="block truncate font-k-mono text-sm font-medium tracking-normal text-dash-ink">
              {row.lastAlertAt ? formatDateShort(row.lastAlertAt) : "Ninguna"}
            </span>
          }
        />
      </AdminStatStrip>

      <div className="flex flex-col gap-4">
        <p className={`${LABEL_CLASS} flex items-center gap-2`}>
          <ToneIcon icon={MapsLocation01Icon} tone="red" size="card" />
          Zona
        </p>
        <div>
          <label htmlFor="zone-point" className={adminLabelClass}>
            Centro de la zona
          </label>
          <input
            id="zone-point"
            value={point}
            onChange={(e) => setPoint(e.target.value)}
            placeholder="19.7027, -101.1923 o un enlace de Google Maps"
            className={`${adminInputClass} font-k-mono`}
          />
          <p className="mt-1.5 text-xs text-dash-muted">
            {point && !parsed ? (
              <span className="font-medium text-tint-red-fg">No reconocemos ese punto. Usa «latitud, longitud».</span>
            ) : parsed ? (
              <a href={mapsUrl(parsed.lat, parsed.lng)} target="_blank" rel="noopener noreferrer" className={`${QUIET_LINK_CLASS} text-xs`}>
                Ver en Google Maps
              </a>
            ) : (
              "Sin zona: no puede recibir alertas."
            )}
          </p>
        </div>
        <div>
          <label htmlFor="zone-radius" className={adminLabelClass}>
            Radio: <span className="font-k-mono text-dash-ink">{radius} km</span>
          </label>
          <input
            id="zone-radius"
            type="range"
            min={1}
            max={50}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="h-11 w-full cursor-pointer accent-[var(--dash-ink)]"
          />
        </div>
        <AdminButton
          variant="dark"
          onClick={() => void save()}
          disabled={loading || (!pointChanged && !radiusChanged) || (Boolean(point) && !parsed)}
        >
          Guardar zona
        </AdminButton>
      </div>

      <div className="flex flex-col gap-2 border-t border-dash-line pt-5">
        <AdminButton
          variant={row.enabled ? "danger-outline" : "outline"}
          onClick={() => void save({ enabled: !row.enabled })}
          disabled={loading || (!row.enabled && !parsed)}
        >
          {row.enabled ? "Apagar sus alertas de zona" : "Encender sus alertas de zona"}
        </AdminButton>
        {row.whatsapp !== "off" ? (
          <AdminButton
            variant="danger-outline"
            onClick={async () => {
              const confirmed = await confirm({
                title: "Apagar WhatsApp",
                message: `¿Apagar todos los avisos por WhatsApp de ${name}? Solo esa persona puede volver a encenderlos.`,
                confirmText: "Apagar",
              });
              if (confirmed) void save({ disableWhatsapp: true });
            }}
            disabled={loading}
          >
            Apagar su WhatsApp
          </AdminButton>
        ) : (
          <p className="text-xs text-dash-muted">
            No recibe avisos por WhatsApp. Solo esa persona puede activarlos (Meta exige que acepte).
          </p>
        )}
        <Link
          href={Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "avisos", persona: row.email || row.name })}
          className={adminButtonClass({ variant: "ghost", size: "sm" })}
        >
          Ver los avisos que recibió
        </Link>
      </div>
    </div>
      {confirmDialog}
    </>
  );
}
