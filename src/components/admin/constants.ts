import type { AppTone } from "kadesh/components/app-shell/tones";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  Bone01Icon,
  Bug01Icon,
  Building06Icon,
  Calendar03Icon,
  CashierIcon,
  CharityIcon,
  ChartLineData01Icon,
  DashboardBrowsingIcon,
  DashboardSquare01Icon,
  Mail01Icon,
  MapsLocation01Icon,
  NoteEditIcon,
  Notification03Icon,
  PackageIcon,
  SecurityBlockIcon,
  SparklesIcon,
  Stethoscope02Icon,
  Store01Icon,
  Megaphone01Icon,
  Task01Icon,
  ToolsIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { PIPELINE_STATUS, Role } from "kadesh/constants/constans";

export const ADMIN_TABS = {
  OVERVIEW: "inicio",
  CLIENTS: "clientes",
  ACTIVITY: "actividad",
  ERRORS: "errores",
  SECURITY: "seguridad",
  ANALYTICS: "analitica",
  PLANS: "planes",
  CONTENT: "contenido",
  RELEASES: "novedades",
  PET_PLACES: "veterinarias",
  POS: "pos",
} as const;

export type AdminTab = (typeof ADMIN_TABS)[keyof typeof ADMIN_TABS];

/** Globos del menú (salen de `ADMIN_NAV_COUNTS_QUERY`). */
export type AdminNavBadgeKey =
  | "pendingPlaces"
  | "pendingServices"
  | "pendingEvents"
  | "pendingRescues"
  | "pendingStoreOrders"
  | "openErrors";

export type AdminNavItemConfig = {
  id: string;
  label: string;
  icon: IconSvgElement;
  /** Color layer (brand v2): icon color in the sidebar and tile next to the page title. */
  tone: AppTone;
  tab: AdminTab;
  /** `vista` que abre este item (sin vista = la de entrada de la sección). */
  vista?: string;
  description: string;
  badgeKey?: AdminNavBadgeKey;
};

/**
 * Menú lateral de Operaciones. Cada item es una sección (`tab`) o una vista de ella (`vista`):
 * Empresas/Personas, Blog/Correos y las cuatro de Kadesh Pet ya no tienen segmentado propio.
 */
export const ADMIN_NAV_GROUPS: Array<{ id: string; title: string; items: AdminNavItemConfig[] }> = [
  {
    id: "general",
    title: "General",
    items: [
      { id: "inicio", tone: "gray", label: "Inicio", icon: DashboardSquare01Icon, tab: "inicio", description: "Cómo va Kadesh y lo que requiere atención." },
      { id: "actividad", tone: "blue", label: "Actividad", icon: Activity01Icon, tab: "actividad", description: "Lo que pasa en la plataforma, de todas las empresas." },
      { id: "errores", tone: "red", label: "Errores", icon: Bug01Icon, tab: "errores", description: "Lo que le falla a la gente, agrupado por error.", badgeKey: "openErrors" },
      { id: "seguridad", tone: "amber", label: "Seguridad", icon: SecurityBlockIcon, tab: "seguridad", description: "Límites rebasados, IPs bloqueadas y cuentas desde la misma IP." },
      { id: "analitica", tone: "teal", label: "Analítica", icon: ChartLineData01Icon, tab: "analitica", description: "Salud, ventas, activación, retención, uso, demanda y de dónde llegan." },
    ],
  },
  {
    id: "clientes",
    title: "Clientes",
    items: [
      { id: "empresas", tone: "blue", label: "Empresas", icon: Building06Icon, tab: "clientes", description: "Cada empresa con su plan, equipo, CRM y consumo." },
      { id: "personas", tone: "violet", label: "Personas", icon: UserGroupIcon, tab: "clientes", vista: "personas", description: "Todas las cuentas, con o sin empresa." },
      { id: "planes", tone: "amber", label: "Planes", icon: PackageIcon, tab: "planes", description: "Catálogo, precios y módulos de cada plan." },
    ],
  },
  {
    id: "contenido",
    title: "Contenido",
    items: [
      { id: "blog", tone: "orange", label: "Blog", icon: NoteEditIcon, tab: "contenido", description: "Artículos, categorías y etiquetas de los dos blogs." },
      { id: "correos", tone: "blue", label: "Correos", icon: Mail01Icon, tab: "contenido", vista: "correos", description: "Correos con la marca de Pet o de Negocios." },
      { id: "novedades", tone: "violet", label: "Novedades", icon: SparklesIcon, tab: "novedades", description: "Lo nuevo de la plataforma para tus clientes." },
    ],
  },
  {
    id: "pet",
    title: "Kadesh Pet",
    items: [
      { id: "pet-resumen", tone: "gray", label: "Resumen", icon: DashboardBrowsingIcon, tab: "veterinarias", description: "Animales, veterinarias y cuentas de Kadesh Pet en cifras." },
      { id: "pet-animales", tone: "amber", label: "Animales", icon: Bone01Icon, tab: "veterinarias", vista: "animales", description: "Reportes de animales perdidos, encontrados y en adopción." },
      { id: "pet-fichas", tone: "teal", label: "Veterinarias", icon: Stethoscope02Icon, tab: "veterinarias", vista: "fichas", description: "Fichas del directorio, reclamos y pipeline.", badgeKey: "pendingPlaces" },
      { id: "pet-servicios", tone: "blue", label: "Servicios", icon: Task01Icon, tab: "veterinarias", vista: "servicios", description: "Servicios que piden las veterinarias.", badgeKey: "pendingServices" },
      { id: "pet-eventos", tone: "red", label: "Eventos", icon: Calendar03Icon, tab: "veterinarias", vista: "eventos", description: "Campañas, jornadas y ferias que publica la comunidad.", badgeKey: "pendingEvents" },
      { id: "pet-rescate", tone: "green", label: "Espacios de rescate", icon: CharityIcon, tab: "veterinarias", vista: "espacios-rescate", description: "Rescatistas, refugios y colectivos: verificarlos y marcar aliados.", badgeKey: "pendingRescues" },
      { id: "pet-avisos", tone: "violet", label: "Avisos", icon: Notification03Icon, tab: "veterinarias", vista: "avisos", description: "Cada aviso a quién le llegó y por dónde: campana, push y WhatsApp." },
      { id: "pet-alertas-zona", tone: "red", label: "Alertas de zona", icon: MapsLocation01Icon, tab: "veterinarias", vista: "alertas-zona", description: "Quién recibe alertas de mascotas cerca, su zona y sus canales." },
      { id: "pet-tienda", tone: "green", label: "Tienda", icon: Store01Icon, tab: "veterinarias", vista: "tienda", description: "Pedidos, productos, reseñas y ajustes de la tienda de Kadesh Pet.", badgeKey: "pendingStoreOrders" },
      { id: "pet-anuncios", tone: "orange", label: "Anuncios", icon: Megaphone01Icon, tab: "veterinarias", vista: "anuncios", description: "Los anuncios de la web y la app: dónde salen, cuánto se ven y cuántos los tocan." },
    ],
  },
  {
    id: "pos",
    title: "Kadesh POS",
    items: [
      { id: "pos-resumen", tone: "gray", label: "Resumen", icon: DashboardBrowsingIcon, tab: "pos", description: "Negocios, pruebas, cobros y uso del punto de venta." },
      { id: "pos-negocios", tone: "green", label: "Negocios", icon: CashierIcon, tab: "pos", vista: "negocios", description: "Quién tiene Kadesh POS, su plan y su acceso." },
      { id: "pos-planes", tone: "amber", label: "Planes", icon: PackageIcon, tab: "pos", vista: "planes", description: "Precio, visibilidad y lo que se lee de cada plan del POS." },
      { id: "pos-instalaciones", tone: "teal", label: "Instalaciones", icon: ToolsIcon, tab: "pos", vista: "instalaciones", description: "Quién pidió instalación, qué eligió, cuánto deja, y los precios de la página." },
      { id: "pos-actividad", tone: "blue", label: "Actividad", icon: Activity01Icon, tab: "pos", vista: "actividad", description: "Lo que pasa en las cajas de todos los negocios." },
    ],
  },
];

/** Item del menú que corresponde a la URL actual. */
export function activeAdminNavItem(params: URLSearchParams | { get: (key: string) => string | null }): {
  group: (typeof ADMIN_NAV_GROUPS)[number];
  item: AdminNavItemConfig;
} {
  const tab = parseAdminTab(params.get("tab"));
  const vista = params.get("vista");
  let id: string = tab;
  if (tab === ADMIN_TABS.CLIENTS) {
    id = vista === "personas" || params.get("usuario") ? "personas" : "empresas";
  } else if (tab === ADMIN_TABS.CONTENT) {
    id = vista === "correos" ? "correos" : "blog";
  } else if (tab === ADMIN_TABS.PET_PLACES) {
    // El item de Kadesh Pet con esa `vista` (Animales, Avisos…); sin vista o desconocida, Resumen.
    const petItem = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find(
      (candidate) => candidate.tab === ADMIN_TABS.PET_PLACES && candidate.vista && candidate.vista === vista,
    );
    id = petItem?.id ?? "pet-resumen";
  } else if (tab === ADMIN_TABS.POS) {
    const posItem = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find(
      (candidate) => candidate.tab === ADMIN_TABS.POS && candidate.vista && candidate.vista === vista,
    );
    id = posItem?.id ?? "pos-resumen";
  } else if (tab === ADMIN_TABS.RELEASES) {
    id = "novedades";
  }
  for (const group of ADMIN_NAV_GROUPS) {
    const item = group.items.find((candidate) => candidate.id === id);
    if (item) return { group, item };
  }
  return { group: ADMIN_NAV_GROUPS[0], item: ADMIN_NAV_GROUPS[0].items[0] };
}

export const ADMIN_TAB_ITEMS: Array<{
  id: AdminTab;
  label: string;
  description: string;
}> = [
  {
    id: ADMIN_TABS.OVERVIEW,
    label: "Inicio",
    description: "Resumen y lo que requiere atención",
  },
  {
    id: ADMIN_TABS.CLIENTS,
    label: "Clientes",
    description: "Empresas, personas, plan, CRM y consumo",
  },
  {
    id: ADMIN_TABS.ACTIVITY,
    label: "Actividad",
    description: "Lo que pasa en la plataforma, de todas las empresas",
  },
  {
    id: ADMIN_TABS.ERRORS,
    label: "Errores",
    description: "Lo que le falla a la gente, agrupado por error",
  },
  {
    id: ADMIN_TABS.SECURITY,
    label: "Seguridad",
    description: "Límites rebasados, IPs bloqueadas y cuentas desde la misma IP",
  },
  {
    id: ADMIN_TABS.ANALYTICS,
    label: "Analítica",
    description: "Salud, activación, retención, uso, demanda y de dónde llegan",
  },
  {
    id: ADMIN_TABS.PLANS,
    label: "Planes",
    description: "Catálogo, precios y módulos",
  },
  {
    id: ADMIN_TABS.CONTENT,
    label: "Contenido",
    description: "Blog y correos",
  },
  {
    id: ADMIN_TABS.RELEASES,
    label: "Novedades",
    description: "Lo nuevo de la plataforma para tus clientes",
  },
  {
    id: ADMIN_TABS.PET_PLACES,
    label: "Kadesh Pet",
    description: "Animales, veterinarias, servicios y eventos",
  },
  {
    id: ADMIN_TABS.POS,
    label: "Kadesh POS",
    description: "Negocios, pruebas y actividad del punto de venta",
  },
];

/** Vistas dentro de Clientes. */
export const CLIENTS_VISTAS = {
  COMPANIES: "empresas",
  PEOPLE: "personas",
} as const;

export type ClientsVista = (typeof CLIENTS_VISTAS)[keyof typeof CLIENTS_VISTAS];

export function parseClientsVista(vista: string | null): ClientsVista {
  return vista === CLIENTS_VISTAS.PEOPLE
    ? CLIENTS_VISTAS.PEOPLE
    : CLIENTS_VISTAS.COMPANIES;
}

/** Secciones del detalle 360 de una empresa (`&detalle=`). */
export const CLIENT_SECTIONS = {
  SUMMARY: "resumen",
  ACTIVITY: "actividad",
  CRM: "crm",
  USAGE: "consumo",
  BILLING: "plan",
  TEAM: "equipo",
  INTEGRATIONS: "integraciones",
  POS: "pos",
  NOTES: "notas",
} as const;

export type ClientSection = (typeof CLIENT_SECTIONS)[keyof typeof CLIENT_SECTIONS];

export const CLIENT_SECTION_ITEMS: Array<{ id: ClientSection; label: string }> = [
  { id: CLIENT_SECTIONS.SUMMARY, label: "Resumen" },
  { id: CLIENT_SECTIONS.ACTIVITY, label: "Actividad" },
  { id: CLIENT_SECTIONS.CRM, label: "CRM" },
  { id: CLIENT_SECTIONS.USAGE, label: "Consumo" },
  { id: CLIENT_SECTIONS.BILLING, label: "Plan y pagos" },
  { id: CLIENT_SECTIONS.TEAM, label: "Equipo" },
  { id: CLIENT_SECTIONS.INTEGRATIONS, label: "Integraciones" },
  { id: CLIENT_SECTIONS.POS, label: "Kadesh POS" },
  { id: CLIENT_SECTIONS.NOTES, label: "Notas" },
];

export function parseClientSection(value: string | null): ClientSection {
  const match = CLIENT_SECTION_ITEMS.find((item) => item.id === value);
  return match?.id ?? CLIENT_SECTIONS.SUMMARY;
}

/** Subvistas de CRM (`&sub=`). */
export const CRM_SUBVIEWS = {
  LEADS: "leads",
  PIPELINE: "pipeline",
  QUOTATIONS: "cotizaciones",
  FOLLOW_UP: "seguimiento",
  WORKSPACES: "espacios",
} as const;

export type CrmSubview = (typeof CRM_SUBVIEWS)[keyof typeof CRM_SUBVIEWS];

export const CRM_SUBVIEW_ITEMS: Array<{ id: CrmSubview; label: string }> = [
  { id: CRM_SUBVIEWS.LEADS, label: "Leads" },
  { id: CRM_SUBVIEWS.PIPELINE, label: "Pipeline" },
  { id: CRM_SUBVIEWS.QUOTATIONS, label: "Cotizaciones" },
  { id: CRM_SUBVIEWS.FOLLOW_UP, label: "Seguimiento" },
  { id: CRM_SUBVIEWS.WORKSPACES, label: "Espacios" },
];

export function parseCrmSubview(value: string | null): CrmSubview {
  return CRM_SUBVIEW_ITEMS.find((item) => item.id === value)?.id ?? CRM_SUBVIEWS.LEADS;
}

/** Subvistas de Consumo (`&sub=`). */
export const USAGE_SUBVIEWS = {
  CREDITS: "creditos",
  EXTRACTIONS: "extracciones",
  AI: "ia",
} as const;

export type UsageSubview = (typeof USAGE_SUBVIEWS)[keyof typeof USAGE_SUBVIEWS];

export const USAGE_SUBVIEW_ITEMS: Array<{ id: UsageSubview; label: string }> = [
  { id: USAGE_SUBVIEWS.CREDITS, label: "Créditos" },
  { id: USAGE_SUBVIEWS.EXTRACTIONS, label: "Extracciones" },
  { id: USAGE_SUBVIEWS.AI, label: "IA" },
];

export function parseUsageSubview(value: string | null): UsageSubview {
  return USAGE_SUBVIEW_ITEMS.find((item) => item.id === value)?.id ?? USAGE_SUBVIEWS.CREDITS;
}

/** Filtro de extracciones (Consumo → Extracciones). */
export const SYNC_STATUS_FILTERS = [
  { value: "all", label: "Todas" },
  { value: "failed", label: "Falló" },
  { value: "ok", label: "OK" },
] as const;

export type SyncStatusFilter = (typeof SYNC_STATUS_FILTERS)[number]["value"];

/** Estado vigente de la empresa (filtro de `adminCompanies`). `none` = sin suscripción. */
export const COMPANY_STATUS_FILTERS = [
  { value: "all", label: "Todas" },
  { value: "active", label: "Activas" },
  { value: "trialing", label: "Prueba" },
  { value: "past_due", label: "Vencidas" },
  { value: "unpaid", label: "No pagadas" },
  { value: "cancelled", label: "Canceladas" },
  { value: "none", label: "Sin plan" },
] as const;

export type CompanyStatusFilter = (typeof COMPANY_STATUS_FILTERS)[number]["value"];

export function parseCompanyStatusFilter(value: string | null): CompanyStatusFilter {
  return (
    COMPANY_STATUS_FILTERS.find((option) => option.value === value)?.value ?? "all"
  );
}

export const COMPANY_SORT_OPTIONS = [
  { value: "recent", label: "Alta reciente" },
  { value: "activity", label: "Último acceso" },
  { value: "health", label: "Salud (peor primero)" },
  { value: "name", label: "Nombre" },
] as const;

export type CompanySort = (typeof COMPANY_SORT_OPTIONS)[number]["value"];

/** Filtro por dueño de cuenta de Kadesh (`&cuentas=mias`). */
export const COMPANY_OWNER_FILTERS = [
  { value: "todas", label: "Todas" },
  { value: "mias", label: "Mis cuentas" },
] as const;

export type CompanyOwnerFilter = (typeof COMPANY_OWNER_FILTERS)[number]["value"];

export function parseCompanyOwnerFilter(value: string | null): CompanyOwnerFilter {
  return value === "mias" ? "mias" : "todas";
}

export function parseCompanySort(value: string | null): CompanySort {
  return COMPANY_SORT_OPTIONS.find((option) => option.value === value)?.value ?? "recent";
}

/**
 * Tipos del feed de actividad: `slug` va en la URL (`&tipo=`), `type` es el del API
 * (`adminActivityFeed`). En UI no decimos "auth" ni "billing".
 */
export const ACTIVITY_TYPES = [
  { slug: "accesos", type: "auth", label: "Accesos" },
  { slug: "extraccion", type: "extraction", label: "Extracción" },
  { slug: "crm", type: "crm", label: "CRM" },
  { slug: "equipo", type: "team", label: "Equipo" },
  { slug: "ia", type: "ai", label: "IA" },
  { slug: "creditos", type: "credits", label: "Créditos" },
  { slug: "pagos", type: "billing", label: "Pagos" },
  { slug: "whatsapp", type: "whatsapp", label: "WhatsApp" },
  { slug: "calendario", type: "calendar", label: "Calendario" },
  { slug: "admin", type: "admin", label: "Kadesh" },
  // Secciones que abren: mucho volumen, por eso "Todo" no la incluye (el back la excluye).
  { slug: "navegacion", type: "product", label: "Navegación" },
  // Lo que le falló a alguien en el panel (fase 5) o en el navegador (fase 6.1).
  { slug: "errores", type: "errors", label: "Errores" },
  // Reportes, comentarios, reseñas y veterinarias de Kadesh Pet (fase 6.4).
  { slug: "pet", type: "pet", label: "Kadesh Pet" },
  // Límites rebasados y bloqueos de IP (fase 6.5).
  { slug: "seguridad", type: "security", label: "Seguridad" },
] as const;

export type ActivityTypeSlug = (typeof ACTIVITY_TYPES)[number]["slug"];
export type ActivityApiType = (typeof ACTIVITY_TYPES)[number]["type"];

export const ACTIVITY_TYPE_FILTERS: Array<{ value: ActivityTypeSlug | "todo"; label: string }> = [
  { value: "todo", label: "Todo" },
  ...ACTIVITY_TYPES.map((t) => ({ value: t.slug, label: t.label })),
];

export function parseActivityTypeSlug(value: string | null): ActivityTypeSlug | "todo" {
  return ACTIVITY_TYPES.find((t) => t.slug === value)?.slug ?? "todo";
}

export function activityApiTypes(slug: ActivityTypeSlug | "todo"): ActivityApiType[] | null {
  if (slug === "todo") return null;
  const match = ACTIVITY_TYPES.find((t) => t.slug === slug);
  return match ? [match.type] : null;
}

export const ACTIVITY_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  ACTIVITY_TYPES.map((t) => [t.type, t.label]),
);

/** Secciones del panel del cliente (`section` de `ui.section_viewed`). Las demás se muestran tal cual. */
export const PANEL_SECTION_LABELS: Record<string, string> = {
  extraccion: "Extracción (mapa)",
  inicio: "Inicio",
  profile: "Datos del perfil",
  usuarios: "Usuarios",
  ai: "IA",
  clientes: "Clientes",
  vendedores: "Vendedores",
  archivos: "Archivos",
  proyectos: "Proyectos",
  cotizaciones: "Cotizaciones",
  calendar: "Calendario",
  workspaces: "Espacios de trabajo",
  whatsapp: "WhatsApp",
  analitica: "Analítica",
  referidos: "Referidos",
  novedades: "Novedades",
  creditos: "Créditos",
  "google-calendar": "Google Calendar",
};

/** App que hizo la petición (`ActivityEvent.app`): `slug` va en la URL (`&app=`). */
export const ACTIVITY_APPS = [
  { slug: "pet", value: "pet-web", label: "Kadesh Pet" },
  { slug: "negocios", value: "business-web", label: "Negocios" },
  { slug: "movil", value: "pet-mobile", label: "App móvil" },
  { slug: "pos", value: "pos-web", label: "Kadesh POS" },
] as const;

export type ActivityAppSlug = (typeof ACTIVITY_APPS)[number]["slug"];

export const ACTIVITY_APP_FILTERS: Array<{ value: ActivityAppSlug | "todas"; label: string }> = [
  { value: "todas", label: "Todas" },
  ...ACTIVITY_APPS.map((app) => ({ value: app.slug, label: app.label })),
];

export function parseActivityAppSlug(value: string | null): ActivityAppSlug | "todas" {
  return ACTIVITY_APPS.find((app) => app.slug === value)?.slug ?? "todas";
}

export function activityAppValue(slug: ActivityAppSlug | "todas"): string | null {
  return ACTIVITY_APPS.find((app) => app.slug === slug)?.value ?? null;
}

export const ACTIVITY_APP_LABELS: Record<string, string> = Object.fromEntries(
  ACTIVITY_APPS.map((app) => [app.value, app.label]),
);

/** Pestañas de `/perfil?tab=` en Kadesh Pet (landing). */
const PET_PROFILE_TAB_LABELS: Record<string, string> = {
  inicio: "Inicio",
  profile: "Datos del perfil",
  pets: "Mascotas",
  posts: "Publicaciones",
  animals: "Reportes",
  appointments: "Citas",
  clinics: "Clínicas",
};

/** Pantallas de Kadesh Pet (landing y app). Los segmentos con id o slug se comparan como `:id`. */
export const PET_PAGE_LABELS: Record<string, string> = {
  "/": "Inicio del sitio",
  "/animales": "Mapa de animales",
  "/animales/nuevo": "Publicar reporte",
  "/animales/:id": "Ficha de animal",
  "/animales/:id/editar": "Editar reporte",
  "/veterinarias": "Directorio de veterinarias",
  "/veterinarias/registro": "Registrar veterinaria",
  "/veterinarias/:id": "Ficha de veterinaria",
  "/blog": "Blog",
  "/blog/:id": "Artículo del blog",
  "/notificaciones": "Notificaciones",
  "/notificaciones/alertas": "Alertas de zona",
  "/notificaciones/ajustes": "Ajustes de avisos",
  "/auth/login": "Iniciar sesión",
  "/auth/register": "Registro",
  "/contacto": "Contacto",
  "/donaciones": "Donaciones",
  "/anunciate": "Anúnciate",
  "/novedades": "Novedades",
};

const PET_PAGE_PATTERNS: Array<[RegExp, string]> = Object.entries(PET_PAGE_LABELS)
  .filter(([path]) => path.includes(":id"))
  .map(([path, label]) => [new RegExp(`^${path.replace(/:id/g, "[^/]+")}/?$`), label]);

/** Ruta legible de una pantalla: "Perfil · Mascotas", "Publicar reporte"… o la ruta tal cual. */
export function pageLabel(page: string | null | undefined): string | null {
  if (!page) return null;
  const [pathname, query = ""] = page.split("?");
  const params = new URLSearchParams(query);
  const tab = params.get("tab");
  if (pathname === "/perfil") {
    return `Perfil · ${PET_PROFILE_TAB_LABELS[tab ?? "inicio"] ?? tab ?? "Inicio"}`;
  }
  if (pathname === "/panel" || pathname.startsWith("/panel/")) {
    const key =
      pathname === "/panel"
        ? tab || "extraccion"
        : pathname
            .replace(/^\/panel\//, "")
            .split("/")
            .map((segment) => (/^[a-z0-9]{20,}$/i.test(segment) ? ":id" : segment))
            .join("/");
    if (pathname.startsWith("/panel/clientes/admin")) return "Operaciones";
    return `Panel · ${PANEL_SECTION_LABELS[key] ?? key}`;
  }
  if (PET_PAGE_LABELS[pathname]) return PET_PAGE_LABELS[pathname];
  const match = PET_PAGE_PATTERNS.find(([pattern]) => pattern.test(pathname));
  return match ? match[1] : null;
}

/** Filtro del feed: todas o solo errores. */
export const ACTIVITY_STATUS_FILTERS = [
  { value: "all", label: "Todas" },
  { value: "errors", label: "Con error" },
] as const;

/** Motivos de "Requiere atención" (`adminOpsSummary.attention`). */
export const ATTENTION_REASON_LABELS: Record<string, string> = {
  past_due: "Pago vencido",
  unpaid: "No pagada",
  trial_expired: "Prueba terminada",
  trial_ending: "Prueba por vencer",
  no_credits: "Sin créditos",
  sync_failures: "Extracciones fallando",
  checkout_failed: "Pago sin completar",
  inactive: "Sin actividad",
  churn_risk: "Riesgo de baja",
  upsell: "Oportunidad de venta",
  app_errors: "Errores en el panel",
  services_request: "Pide activar servicios y recargas",
};

/** Vistas de Analítica (`&vista=`). */
export const ANALYTICS_VISTAS = {
  HEALTH: "salud",
  ACTIVATION: "activacion",
  RETENTION: "retencion",
  ENGAGEMENT: "uso",
  DEMAND: "demanda",
  ACQUISITION: "adquisicion",
  SALES: "ventas",
} as const;

export type AnalyticsVista = (typeof ANALYTICS_VISTAS)[keyof typeof ANALYTICS_VISTAS];

export const ANALYTICS_VISTA_ITEMS: Array<{ id: AnalyticsVista; label: string }> = [
  { id: ANALYTICS_VISTAS.HEALTH, label: "Salud" },
  { id: ANALYTICS_VISTAS.SALES, label: "Ventas" },
  { id: ANALYTICS_VISTAS.ACTIVATION, label: "Activación" },
  { id: ANALYTICS_VISTAS.RETENTION, label: "Retención" },
  { id: ANALYTICS_VISTAS.ENGAGEMENT, label: "Uso" },
  { id: ANALYTICS_VISTAS.DEMAND, label: "Demanda" },
  { id: ANALYTICS_VISTAS.ACQUISITION, label: "Adquisición" },
];

export function parseAnalyticsVista(value: string | null): AnalyticsVista {
  return ANALYTICS_VISTA_ITEMS.find((item) => item.id === value)?.id ?? ANALYTICS_VISTAS.HEALTH;
}

/** Nivel de salud (`label` de `adminHealth`). `slug` va en la URL (`&nivel=`). */
export const HEALTH_LEVELS = [
  { slug: "sana", value: "healthy", label: "Sana" },
  { slug: "observar", value: "watch", label: "Por observar" },
  { slug: "riesgo", value: "risk", label: "En riesgo" },
] as const;

export const HEALTH_LEVEL_LABELS: Record<string, string> = Object.fromEntries(
  HEALTH_LEVELS.map((level) => [level.value, level.label]),
);

/** Color layer: healthy green, watch amber, risk red (any other value falls back to gray). */
export const HEALTH_LEVEL_TONE: Record<string, AppTone> = {
  healthy: "green",
  watch: "amber",
  risk: "red",
};

export const HEALTH_LEVEL_CLASSES: Record<string, string> = {
  healthy: "bg-tint-green text-tint-green-fg",
  watch: "bg-tint-amber text-tint-amber-fg",
  risk: "bg-tint-red text-tint-red-fg",
};

/** Señales de la salud (`flags[].key`). `slug` va en la URL (`&senal=`). */
export const HEALTH_SIGNALS = [
  { slug: "baja", value: "churn_risk", label: "Riesgo de baja" },
  { slug: "venta", value: "upsell", label: "Oportunidad de venta" },
] as const;

export const HEALTH_SIGNAL_LABELS: Record<string, string> = Object.fromEntries(
  HEALTH_SIGNALS.map((signal) => [signal.value, signal.label]),
);

export const HEALTH_TREND_LABELS: Record<string, string> = {
  up: "Subiendo",
  down: "Bajando",
  stable: "Estable",
  new: "Nueva",
  inactive: "Sin uso",
};

/** Partes de la salud y su máximo (mismo orden que en el back). */
export const HEALTH_COMPONENTS = [
  { key: "activity", label: "Constancia", max: 30, hint: "Días con actividad" },
  { key: "adoption", label: "Equipo", max: 15, hint: "Parte del equipo que entra" },
  { key: "usage", label: "Uso", max: 25, hint: "Extracciones, CRM, cotizaciones, WhatsApp" },
  { key: "engagement", label: "Tiempo", max: 15, hint: "Minutos con el panel abierto por persona" },
  { key: "billing", label: "Pago", max: 15, hint: "Plan activo y sin pagos fallidos" },
] as const;

export const HEALTH_SORT_OPTIONS = [
  { value: "risk", label: "Peor salud" },
  { value: "drop", label: "Mayor caída" },
  { value: "best", label: "Mejor salud" },
  { value: "name", label: "Nombre" },
] as const;

export type HealthSort = (typeof HEALTH_SORT_OPTIONS)[number]["value"];

export function parseHealthSort(value: string | null): HealthSort {
  return HEALTH_SORT_OPTIONS.find((option) => option.value === value)?.value ?? "risk";
}

/** Periodos (días) de las vistas de Analítica. */
export const ANALYTICS_DAY_OPTIONS = [
  { value: "30", label: "30 días" },
  { value: "90", label: "90 días" },
  { value: "180", label: "6 meses" },
  { value: "365", label: "1 año" },
] as const;

export function parseAnalyticsDays(value: string | null, fallback = "90"): string {
  return ANALYTICS_DAY_OPTIONS.find((option) => option.value === value)?.value ?? fallback;
}

/** Módulos de `adminEngagement.plans[].modules`. */
export const PRODUCT_MODULE_LABELS: Record<string, string> = {
  extraction: "Extracción",
  crm: "Pipeline y leads",
  activities: "Actividades",
  quotations: "Cotizaciones",
  whatsapp: "WhatsApp",
  ai: "IA",
};

/** Pasos de `UserAuthLog` (historial de accesos). */
export const AUTH_STEP_LABELS: Record<string, string> = {
  REGISTER_SUCCESS: "Se registró",
  REGISTER_FAIL: "Falló el registro",
  REGISTER_FAIL_INVALID_REFERRER: "Código de referido inválido",
  CUSTOM_AUTH_LOGIN: "Inició sesión con contraseña",
  CUSTOM_AUTH_SIGNUP: "Se registró",
  CUSTOM_AUTH_FAIL: "Falló el inicio de sesión",
  GOOGLE_AUTH_LOGIN: "Inició sesión con Google",
  GOOGLE_AUTH_SIGNUP: "Se registró con Google",
  GOOGLE_AUTH_FAIL: "Falló el inicio con Google",
};

/** Pestañas del panel de una persona. */
export const PERSON_TABS = {
  PROFILE: "perfil",
  ACCESS: "accesos",
  ACTIVITY: "actividad",
  DEVICES: "dispositivos",
  CONTROL: "control",
} as const;

export type PersonTab = (typeof PERSON_TABS)[keyof typeof PERSON_TABS];

/** Vistas dentro de Contenido (blog + correos). */
export const CONTENT_VISTAS = {
  ARTICLES: "articulos",
  CATEGORIES: "categorias",
  TAGS: "etiquetas",
  EMAILS: "correos",
} as const;

export type ContentVista = (typeof CONTENT_VISTAS)[keyof typeof CONTENT_VISTAS];

export function parseContentVista(vista: string | null): ContentVista {
  if (vista === CONTENT_VISTAS.CATEGORIES) return CONTENT_VISTAS.CATEGORIES;
  if (vista === CONTENT_VISTAS.TAGS) return CONTENT_VISTAS.TAGS;
  if (vista === CONTENT_VISTAS.EMAILS) return CONTENT_VISTAS.EMAILS;
  return CONTENT_VISTAS.ARTICLES;
}

/** Etiquetas del ledger de créditos (UI en español). */
export const CREDIT_LEDGER_TYPE_LABELS: Record<string, string> = {
  GRANT_PLAN: "Alta del plan",
  GRANT_PURCHASE: "Recarga",
  GRANT_ADMIN: "Crédito admin",
  CONSUME_SYNC: "Gasto sync",
  CONSUME_AI: "Gasto IA",
  ADJUST: "Ajuste",
};

/** Funciones de IA (`TechAiCallLog.feature`). */
export const AI_FEATURE_LABELS: Record<string, string> = {
  connection_test: "Prueba de conexión",
  daily_digest: "Resumen diario",
  monthly_narrative: "Narrativa mensual",
  file_analysis: "Análisis de archivo",
  profile_playbook: "Playbook de perfil",
  company_brief: "Brief de empresa",
  market_analysis: "Análisis de mercado",
};

/** Vistas dentro de la sección Planes. */
export const PLANS_VISTAS = {
  CATALOG: "catalogo",
  MODULES: "modulos",
} as const;

export type PlansVista = (typeof PLANS_VISTAS)[keyof typeof PLANS_VISTAS];

export const POST_PRODUCT = {
  PET: "pet",
  SAAS: "saas",
  ALL: "all",
} as const;

export const POST_PRODUCT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: POST_PRODUCT.PET, label: "Pet" },
  { value: POST_PRODUCT.SAAS, label: "SaaS" },
  { value: POST_PRODUCT.ALL, label: "Ambos" },
];

export const POST_PRODUCT_LABELS: Record<string, string> = {
  [POST_PRODUCT.PET]: "Pet",
  [POST_PRODUCT.SAAS]: "SaaS",
  [POST_PRODUCT.ALL]: "Ambos",
};

/** Product pill (color layer): SaaS/Negocios orange tint, Pet blue (its product tone), both gray. */
export const POST_PRODUCT_BADGE: Record<string, string> = {
  [POST_PRODUCT.PET]: "bg-tint-blue text-tint-blue-fg",
  [POST_PRODUCT.SAAS]: "bg-tint-orange text-tint-orange-fg",
  [POST_PRODUCT.ALL]: "bg-tint-gray text-tint-gray-fg",
};

export const POST_STATUS_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "published", label: "Publicados" },
  { value: "draft", label: "Borradores" },
] as const;

export function parseAdminTab(value: string | null): AdminTab {
  return ADMIN_TAB_ITEMS.find((item) => item.id === value)?.id ?? ADMIN_TABS.OVERVIEW;
}

export function parsePlansVista(vista: string | null): PlansVista {
  return vista === PLANS_VISTAS.MODULES
    ? PLANS_VISTAS.MODULES
    : PLANS_VISTAS.CATALOG;
}

/**
 * Enlaces viejos de Operaciones (antes de juntar Usuarios + Empresas y Blog + Correos).
 * Devuelve los params nuevos o `null` si la URL ya es actual.
 */
export function normalizeLegacyAdminParams(
  params: URLSearchParams,
): URLSearchParams | null {
  const tab = params.get("tab");
  const vista = params.get("vista");
  const next = new URLSearchParams(params.toString());

  if (tab === "usuarios") {
    next.set("tab", ADMIN_TABS.CLIENTS);
    if (vista === "suscripciones") next.delete("vista");
    else next.set("vista", CLIENTS_VISTAS.PEOPLE);
    return next;
  }
  if (tab === "suscripciones") {
    next.set("tab", ADMIN_TABS.CLIENTS);
    next.delete("vista");
    return next;
  }
  if (tab === "empresas") {
    if (vista === "sync" && !params.get("empresa")) {
      next.set("tab", ADMIN_TABS.ACTIVITY);
      next.delete("vista");
      next.set("tipo", "extraccion");
      return next;
    }
    next.set("tab", ADMIN_TABS.CLIENTS);
    next.delete("vista");
    const detalle = params.get("detalle");
    if (detalle === "creditos") {
      next.set("detalle", CLIENT_SECTIONS.USAGE);
      next.set("sub", USAGE_SUBVIEWS.CREDITS);
    } else if (detalle === "sync") {
      next.set("detalle", CLIENT_SECTIONS.USAGE);
      next.set("sub", USAGE_SUBVIEWS.EXTRACTIONS);
    } else if (detalle === "leads") {
      next.set("detalle", CLIENT_SECTIONS.CRM);
      next.set("sub", CRM_SUBVIEWS.LEADS);
    } else {
      next.delete("detalle");
    }
    return next;
  }
  if (tab === "blog") {
    next.set("tab", ADMIN_TABS.CONTENT);
    return next;
  }
  if (tab === "correos") {
    next.set("tab", ADMIN_TABS.CONTENT);
    next.set("vista", CONTENT_VISTAS.EMAILS);
    return next;
  }
  return null;
}

/** Params que pertenecen a una sección: se limpian al cambiar de tab. */
export const ADMIN_SCOPED_PARAMS = [
  "cuentas",
  "vista",
  "empresa",
  "usuario",
  "persona",
  "detalle",
  "sub",
  "estado",
  "orden",
  "rol",
  "conEmpresa",
  "q",
  "pagina",
  "tipo",
  "error",
  "para",
  "nivel",
  "senal",
  "dias",
  "meses",
  "umbral",
  "producto",
  // Kadesh Pet: animal, evento y espacio de rescate abiertos, filtro de Facebook y controles del Resumen.
  "animal",
  "evento",
  "espacio",
  "facebook",
  "rango",
  "agrupar",
  "desglose",
  "metrica",
  "tipo_lugar",
  // "+ Nuevo" de la barra: abre el editor de la sección al llegar.
  "nuevo",
  // Actividad, Errores y Seguridad (fase 6): app, IP y error abierto.
  "app",
  "ip",
  "huella",
  // Kadesh POS: negocio y solicitud de instalación abiertos.
  "negocio",
  "solicitud",
] as const;

/** Arma un enlace interno de Operaciones (siempre sobre `Routes.panelAdmin`). */
export function buildAdminHref(
  base: string,
  params: Record<string, string | null | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}

export const ADMIN_PAGE_SIZE = 25;

export const ROLE_LABELS: Record<string, string> = {
  [Role.ADMIN]: "Admin plataforma",
  [Role.USER]: "Usuario",
  [Role.AUTHOR]: "Autor",
  [Role.ADMIN_COMPANY]: "Admin empresa",
  [Role.GERENCIA]: "Gerencia",
  [Role.VENDEDOR]: "Vendedor",
  [Role.USER_COMPANY]: "Usuario empresa",
};

export const BLOG_PRODUCT_OPTIONS: Array<{
  value: string;
  label: string;
  description: string;
}> = [
  { value: "pet", label: "Blog de Pet", description: "Veterinarias y mascotas" },
  { value: "saas", label: "Blog de SaaS", description: "Ventas y prospección" },
];

export const PET_PLACE_CLAIM_STATUS = {
  UNCLAIMED: "unclaimed",
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
} as const;

/** Origen de la ficha pública en Kadesh Pet (`/veterinarias/{slug}`). */
export const PET_PLACE_PUBLIC_ORIGIN = "https://pet.kadesh.com.mx";

export function petPlacePublicUrl(place: {
  id: string;
  slug?: string | null;
}): string {
  const path = place.slug?.trim() || place.id;
  return `${PET_PLACE_PUBLIC_ORIGIN}/veterinarias/${path}`;
}

/** Días del horario semanal. Los valores coinciden con `dayOfWeek` en el backend. */
export const PET_PLACE_WEEK_DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export const PET_PLACE_SCHEDULE_HOURS = Array.from({ length: 24 }, (_, hour) => hour);

/** Tipos de negocio del directorio Pet (mismo catálogo que `TYPES_PET_SHELTER` en back). */
export const PET_PLACE_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "veterinary", label: "Veterinaria" },
  { value: "pet_shelter", label: "Refugio" },
  { value: "pet_store", label: "Tienda" },
  { value: "pet_boarding", label: "Hotel/Guardería" },
  { value: "pet_park", label: "Parque" },
  { value: "other", label: "Otro" },
];

export type PetPlaceClaimStatus =
  (typeof PET_PLACE_CLAIM_STATUS)[keyof typeof PET_PLACE_CLAIM_STATUS];

export const PET_PLACE_CLAIM_STATUS_OPTIONS: Array<{
  value: PetPlaceClaimStatus | "all";
  label: string;
}> = [
  { value: "all", label: "Todas" },
  { value: PET_PLACE_CLAIM_STATUS.PENDING, label: "En revisión" },
  { value: PET_PLACE_CLAIM_STATUS.VERIFIED, label: "Verificadas" },
  { value: PET_PLACE_CLAIM_STATUS.UNCLAIMED, label: "Sin reclamar" },
  { value: PET_PLACE_CLAIM_STATUS.REJECTED, label: "Rechazadas" },
];

export const PET_PLACE_CLAIM_STATUS_LABELS: Record<string, string> = {
  [PET_PLACE_CLAIM_STATUS.UNCLAIMED]: "Sin reclamar",
  [PET_PLACE_CLAIM_STATUS.PENDING]: "En revisión",
  [PET_PLACE_CLAIM_STATUS.VERIFIED]: "Verificada",
  [PET_PLACE_CLAIM_STATUS.REJECTED]: "Rechazada",
};

/**
 * Color layer (Kadesh Pet v2, 2026-12-22): pending review amber, verified green, rejected red,
 * unclaimed gray. Same tones as `PLACE_CLAIM_TONE` in `pet/petStyles.ts` (bars and dots).
 */
export const PET_PLACE_CLAIM_STATUS_CLASSES: Record<string, string> = {
  [PET_PLACE_CLAIM_STATUS.UNCLAIMED]: "bg-tint-gray text-tint-gray-fg",
  [PET_PLACE_CLAIM_STATUS.PENDING]: "bg-tint-amber text-tint-amber-fg",
  [PET_PLACE_CLAIM_STATUS.VERIFIED]: "bg-tint-green text-tint-green-fg",
  [PET_PLACE_CLAIM_STATUS.REJECTED]: "bg-tint-red text-tint-red-fg",
};

/** Pipeline comercial interno (mismo que los leads del CRM). Solo lo ve y edita el admin. */
export const PET_PLACE_PIPELINE_OPTIONS: Array<{
  value: string;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  ...Object.values(PIPELINE_STATUS).map((value) => ({ value, label: value })),
];

export const PET_PLACE_CLAIM_ROLE_LABELS: Record<string, string> = {
  owner: "Propietario",
  manager: "Encargado",
  vet: "Veterinario",
};

export const PET_PLACE_SERVICE_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export type PetPlaceServiceStatus =
  (typeof PET_PLACE_SERVICE_STATUS)[keyof typeof PET_PLACE_SERVICE_STATUS];

export const PET_PLACE_SERVICE_STATUS_OPTIONS: Array<{
  value: PetPlaceServiceStatus | "all";
  label: string;
}> = [
  { value: PET_PLACE_SERVICE_STATUS.PENDING, label: "Pendientes" },
  { value: PET_PLACE_SERVICE_STATUS.APPROVED, label: "Aprobados" },
  { value: PET_PLACE_SERVICE_STATUS.REJECTED, label: "Rechazados" },
  { value: "all", label: "Todos" },
];

export const PET_PLACE_SERVICE_STATUS_LABELS: Record<string, string> = {
  [PET_PLACE_SERVICE_STATUS.PENDING]: "Pendiente",
  [PET_PLACE_SERVICE_STATUS.APPROVED]: "Aprobado",
  [PET_PLACE_SERVICE_STATUS.REJECTED]: "Rechazado",
};

/** Color layer: pending amber, approved green, rejected red (`SERVICE_STATUS_TONE` in `pet/petStyles.ts`). */
export const PET_PLACE_SERVICE_STATUS_CLASSES: Record<string, string> = {
  [PET_PLACE_SERVICE_STATUS.PENDING]: "bg-tint-amber text-tint-amber-fg",
  [PET_PLACE_SERVICE_STATUS.APPROVED]: "bg-tint-green text-tint-green-fg",
  [PET_PLACE_SERVICE_STATUS.REJECTED]: "bg-tint-red text-tint-red-fg",
};

export const ADMIN_CREDIT_GRANT_PRESETS = [250, 1000, 3000] as const;
export const ADMIN_CREDIT_GRANT_MAX = 50_000;

/** Frecuencias de cobro de un plan (mismos valores que PLAN_FREQUENCY del backend). */
export const PLAN_FREQUENCY_OPTIONS: Array<{
  value: string;
  label: string;
}> = [
  { value: "monthly", label: "Mensual" },
  { value: "annual", label: "Anual" },
  { value: "weekly", label: "Semanal" },
  { value: "once", label: "Pago único" },
];

/** Campos que cambian lo que se le cobra a la gente: exigen verificar con Stripe. */
export const PLAN_BILLING_FIELDS = [
  "cost",
  "currency",
  "frequency",
  "stripePriceId",
] as const;

export const PLAN_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Apagados" },
] as const;

export const SUBSCRIPTION_STATUS_FILTERS = [
  { value: "all", label: "Todas" },
  { value: "active", label: "Activas" },
  { value: "trialing", label: "Prueba" },
  { value: "past_due", label: "Vencidas" },
  { value: "unpaid", label: "No pagadas" },
  { value: "cancelled", label: "Canceladas" },
] as const;
