/**
 * Real Kadesh screenshots used on the home (brand v2): never stock photos or invented people.
 * `width`/`height` are the file's pixels.
 * The old `LANDING_SECTION_IMAGES` (AI-generated people in front of garbled UI) is gone.
 */
export type HomeShot = { src: string; width: number; height: number; alt: string };

const shot = (file: string, width: number, height: number, alt: string): HomeShot => ({
  src: `/images/home/${file}.webp`,
  width,
  height,
  alt,
});

/**
 * Captured 2026-12-21 from the panel with a throwaway database (company «Estudio Prisma», fictional
 * leads with 555 phones). The extraction result card comes from a simulated search response; the
 * map tiles and UI are real. Dark variants (`*-dark.webp`) exist for crm-clients, lead-detail,
 * workspaces and extraction but are not used yet.
 */
export const HOME_SHOTS = {
  extraction: shot("extraction", 2000, 1250, "Extracción de Kadesh en Morelia: restaurantes en un radio de 2 km, pines en el mapa y el aviso «18 leads de Restaurantes agregados»"),
  crmClients: shot("crm-clients", 2000, 1678, "Tabla de clientes del CRM de Kadesh con filtros, etapas del pipeline, teléfono y vendedor asignado"),
  leadDetail: shot("lead-detail", 2000, 1368, "Ficha de un cliente en Kadesh: datos del negocio, Google y redes, etapa «En negociación», notas y actividades"),
  sellers: shot("sellers", 2000, 889, "Panel de vendedores de Kadesh con leads, actividades, propuestas, seguimientos y comisión de cada uno"),
  calendar: shot("calendar", 2000, 1688, "Calendario mensual de Kadesh con actividades de colores y la lista de próximos pendientes"),
  projects: shot("projects", 2000, 806, "Proyectos vinculados a clientes en Kadesh, con estado de cada uno"),
  quotes: shot("quotes", 2000, 1083, "Tabla de cotizaciones de Kadesh con folio, cliente, total en MXN y estado"),
  files: shot("files", 2000, 1241, "Archivos de venta compartidos con el equipo en Kadesh, por categoría"),
  workspaces: shot("workspaces", 2000, 1361, "Espacio de trabajo de Kadesh con tablero Kanban: por hacer, en progreso, completado y cancelado"),
  referrals: shot("referrals", 2000, 1556, "Programa de referidos de Kadesh: código, enlace, datos de pago y negocios referidos"),
} satisfies Record<string, HomeShot>;

export type HomeShotKey = keyof typeof HOME_SHOTS;

/** Shot by key, or `undefined` while a capture is missing (its tab is then not shown). */
export function getHomeShot(key: HomeShotKey): HomeShot | undefined {
  return (HOME_SHOTS as Partial<Record<HomeShotKey, HomeShot>>)[key];
}
