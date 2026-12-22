"use client";

import VendedoresCalendar from "./VendedoresCalendar";

export interface VendedoresCalendarioTabProps {
  userId: string;
  /** Brand v2 page header; only the panel's `?tab=calendar` section shows it. */
  showPageHeader?: boolean;
}

/**
 * Pestaña Calendario: muestra actividades, propuestas y seguimientos de todos los vendedores de la empresa.
 */
export default function VendedoresCalendarioTab({ userId, showPageHeader = false }: VendedoresCalendarioTabProps) {
  return <VendedoresCalendar userId={userId} showPageHeader={showPageHeader} />;
}
