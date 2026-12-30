import {
  Bone01Icon,
  BankIcon,
  Calendar03Icon,
  CharityIcon,
  CodeIcon,
  StethoscopeIcon,
  Notification01Icon,
  SecurityBlockIcon,
  Store01Icon,
  ToolsIcon,
} from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { ADMIN_TABS } from "kadesh/components/admin/constants";
import type { NotificationItem } from "./queries";

/** Mismos valores que `NOTIFICATION_TYPE` en kadesh-back (`models/Notification/constants.ts`). */
export const NOTIFICATION_TYPE = {
  ANIMAL_CREATED: "animal.created",
  PET_PLACE_SERVICE_REQUESTED: "petplace.service_requested",
  /** Un evento de Kadesh Pet nuevo o editado espera revisión (a los admins). */
  EVENT_SUBMITTED: "event.submitted",
  /** Alguien activó un espacio de rescate y espera verificación (a los admins). */
  RESCUE_SUBMITTED: "rescue.submitted",
  USER_BANK_DETAILS_UPDATED: "user.bank_details_updated",
  /** Alguien se pasó de un límite contra abuso (fase 6.5). */
  SECURITY_ALERT: "security.alert",
  /** Alguien pidió un diagnóstico en /servicios (a los admins). El back manda el enlace al lead. */
  SERVICES_DIAGNOSIS_REQUESTED: "services.diagnosis_requested",
  /** A business asked to turn services and top-ups on in its POS (to admins). */
  POS_SERVICES_REQUESTED: "pos.services_requested",
  /** Someone sent «Arma tu instalación» from the POS prices page (to admins). */
  POS_INSTALLATION_REQUESTED: "pos.installation_requested",
} as const;

/**
 * Cada cuánto se revisa el contador de no leídas (sin websockets en esta fase), solo con la
 * pestaña visible. Eran 60 s también en segundo plano: 1,440 peticiones al día por pestaña abierta.
 */
export const NOTIFICATIONS_POLL_MS = 3 * 60_000;
/** Al volver a la pestaña se revisa de inmediato si estuvo oculta al menos este tiempo. */
export const NOTIFICATIONS_REFRESH_AFTER_HIDDEN_MS = 30_000;
export const NOTIFICATIONS_PAGE_SIZE = 20;

export function notificationIcon(type: string | null) {
  switch (type) {
    case NOTIFICATION_TYPE.ANIMAL_CREATED:
      return Bone01Icon;
    case NOTIFICATION_TYPE.PET_PLACE_SERVICE_REQUESTED:
      return StethoscopeIcon;
    case NOTIFICATION_TYPE.EVENT_SUBMITTED:
      return Calendar03Icon;
    case NOTIFICATION_TYPE.RESCUE_SUBMITTED:
      return CharityIcon;
    case NOTIFICATION_TYPE.USER_BANK_DETAILS_UPDATED:
      return BankIcon;
    case NOTIFICATION_TYPE.SECURITY_ALERT:
      return SecurityBlockIcon;
    case NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED:
      return CodeIcon;
    case NOTIFICATION_TYPE.POS_SERVICES_REQUESTED:
      return Store01Icon;
    case NOTIFICATION_TYPE.POS_INSTALLATION_REQUESTED:
      return ToolsIcon;
    default:
      return Notification01Icon;
  }
}

/** A dónde lleva el clic: la sección de Operaciones que resuelve el aviso. */
export function notificationHref(item: NotificationItem): string | null {
  switch (item.type) {
    case NOTIFICATION_TYPE.ANIMAL_CREATED:
      return item.entityId
        ? Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "animales", animal: item.entityId })
        : Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "animales" });
    case NOTIFICATION_TYPE.PET_PLACE_SERVICE_REQUESTED:
      return Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "servicios" });
    case NOTIFICATION_TYPE.EVENT_SUBMITTED:
      return item.entityId
        ? Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "eventos", evento: item.entityId })
        : Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "eventos" });
    case NOTIFICATION_TYPE.RESCUE_SUBMITTED:
      return item.entityId
        ? Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "espacios-rescate", espacio: item.entityId })
        : Routes.panelAdminTab(ADMIN_TABS.PET_PLACES, { vista: "espacios-rescate" });
    case NOTIFICATION_TYPE.USER_BANK_DETAILS_UPDATED:
      return Routes.panelAdminTab(ADMIN_TABS.CLIENTS);
    // El back manda la Actividad filtrada por la IP; si no, Seguridad.
    case NOTIFICATION_TYPE.SECURITY_ALERT:
      return item.url || Routes.panelAdminTab(ADMIN_TABS.SECURITY);
    // El lead en el CRM, si se guardó; si no, nada (el detalle va en el modal).
    case NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED:
      return item.url || null;
    // The company's Kadesh POS tab; the back sends the link with its id.
    case NOTIFICATION_TYPE.POS_SERVICES_REQUESTED:
      return item.url || Routes.panelAdminTab(ADMIN_TABS.CLIENTS);
    // The request open in Kadesh POS → Instalaciones.
    case NOTIFICATION_TYPE.POS_INSTALLATION_REQUESTED:
      return item.url || Routes.panelAdminTab(ADMIN_TABS.POS, { vista: "instalaciones" });
    default:
      return item.url || null;
  }
}

/**
 * Avisos que al clic abren el modal de detalle en vez de navegar (además de los que no tienen
 * a dónde ir). Un diagnóstico trae los datos de la solicitud; el modal ofrece abrir el lead.
 */
export function opensDetailModal(item: NotificationItem): boolean {
  return item.type === NOTIFICATION_TYPE.SERVICES_DIAGNOSIS_REQUESTED;
}
