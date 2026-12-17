/** Vistas de Kadesh POS en Operaciones (`?tab=pos&vista=`). Sin `vista` = Resumen. */
export const POS_VISTAS = {
  SUMMARY: "resumen",
  BUSINESSES: "negocios",
  PLANS: "planes",
  ACTIVITY: "actividad",
} as const;

export type PosVista = (typeof POS_VISTAS)[keyof typeof POS_VISTAS];

export function parsePosVista(value: string | null): PosVista {
  return Object.values(POS_VISTAS).find((vista) => vista === value) ?? POS_VISTAS.SUMMARY;
}

/** Negocio abierto (id de la empresa), para enlazarlo directo. */
export const POS_BUSINESS_PARAM = "negocio";

export const POS_PAGE_SIZE = 25;

/** Copia de `COMPANY_APP` y `COMPANY_APP_STATUS` de kadesh-back (models/Saas/SaasCompanyApp/constants.ts). */
const POS_APP = "pos";

export const POS_APP_STATUS = {
  TRIAL: "trial",
  ACTIVE: "active",
  GRACE: "grace",
  READ_ONLY: "read_only",
  CANCELLED: "cancelled",
} as const;

export type PosAppStatus = (typeof POS_APP_STATUS)[keyof typeof POS_APP_STATUS];

export const POS_APP_STATUS_LABELS: Record<string, string> = {
  trial: "En prueba",
  active: "Activo",
  grace: "Pago pendiente",
  read_only: "Solo lectura",
  cancelled: "Cancelado",
};

export const POS_APP_STATUS_TONE: Record<string, "neutral" | "ok" | "warning" | "danger" | "accent"> = {
  trial: "accent",
  active: "ok",
  grace: "warning",
  read_only: "danger",
  cancelled: "neutral",
};

type PosAppState = {
  status?: string | null;
  trialEndsAt?: string | null;
  graceEndsAt?: string | null;
  stripeSubscriptionId?: string | null;
};

/**
 * Eligió plan durante la prueba: el back lo marca activo, pero Stripe aún no cobra nada hasta
 * `trialEndsAt` (el día del primer cobro). Para Operaciones sigue en prueba.
 */
export function isTrialWithPlan(row: PosAppState, now: number): boolean {
  return (
    row.status === POS_APP_STATUS.ACTIVE &&
    Boolean(row.stripeSubscriptionId) &&
    !!row.trialEndsAt &&
    new Date(row.trialEndsAt).getTime() >= now
  );
}

/**
 * Igual que `effectiveCompanyAppStatus` del back: una prueba o gracia vencida es solo lectura.
 * Además, quien eligió plan en la prueba cuenta como "en prueba" hasta su primer cobro.
 */
export function effectivePosStatus(row: PosAppState, now: number): string {
  const passed = (value?: string | null) => !!value && new Date(value).getTime() < now;
  if (isTrialWithPlan(row, now)) return POS_APP_STATUS.TRIAL;
  if (row.status === POS_APP_STATUS.TRIAL && passed(row.trialEndsAt)) return POS_APP_STATUS.READ_ONLY;
  if (row.status === POS_APP_STATUS.GRACE && passed(row.graceEndsAt)) return POS_APP_STATUS.READ_ONLY;
  return row.status ?? "";
}

/** Stripe está cobrando (o reintentando): el webhook manda sobre el estado y no se cambia a mano. */
export function isBilledByStripe(row: PosAppState): boolean {
  return (
    Boolean(row.stripeSubscriptionId) &&
    (row.status === POS_APP_STATUS.ACTIVE || row.status === POS_APP_STATUS.GRACE)
  );
}

export type PosStatusFilter = "all" | PosAppStatus;

export const POS_STATUS_FILTERS: Array<{ value: PosStatusFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "trial", label: "En prueba" },
  { value: "active", label: "Activos" },
  { value: "grace", label: "Pago pendiente" },
  { value: "read_only", label: "Solo lectura" },
  { value: "cancelled", label: "Cancelados" },
];

export function parsePosStatusFilter(value: string | null): PosStatusFilter {
  return POS_STATUS_FILTERS.find((option) => option.value === value)?.value ?? "all";
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Hora actual redondeada a 10 min, para que las variables (y el caché) no cambien en cada visita. */
export function roundedNow(): number {
  const window = 10 * 60 * 1000;
  return Math.floor(Date.now() / window) * window;
}

/** `where` de `saasCompanyApps` por estado vigente (cuenta las pruebas y gracias ya vencidas). */
export function posAppWhere(filter: PosStatusFilter, now: number): Record<string, unknown> {
  const at = new Date(now).toISOString();
  const base = { app: { equals: POS_APP } };
  const running = (field: "trialEndsAt" | "graceEndsAt") => ({
    OR: [{ [field]: { equals: null } }, { [field]: { gte: at } }],
  });
  switch (filter) {
    case "all":
      return base;
    case "trial":
      // También quien ya eligió plan pero aún no paga su primer cobro (ver `isTrialWithPlan`).
      return {
        ...base,
        OR: [
          { status: { equals: "trial" }, ...running("trialEndsAt") },
          { status: { equals: "active" }, stripeSubscriptionId: { not: { equals: null } }, trialEndsAt: { gte: at } },
        ],
      };
    case "active":
      return {
        ...base,
        status: { equals: "active" },
        OR: [{ trialEndsAt: { equals: null } }, { trialEndsAt: { lt: at } }, { stripeSubscriptionId: { equals: null } }],
      };
    case "grace":
      return { ...base, status: { equals: filter }, ...running("graceEndsAt") };
    case "read_only":
      return {
        ...base,
        OR: [
          { status: { equals: "read_only" } },
          { status: { equals: "trial" }, trialEndsAt: { lt: at } },
          { status: { equals: "grace" }, graceEndsAt: { lt: at } },
        ],
      };
    default:
      return { ...base, status: { equals: filter } };
  }
}

/** Copia de `POS_ACTIVITY_CATEGORY` de kadesh-back (models/Pos/constants.ts). */
export const POS_ACTIVITY_FILTERS = [
  { value: "all", label: "Todo" },
  { value: "access", label: "Accesos" },
  { value: "cash", label: "Efectivo y turnos" },
  { value: "sales", label: "Ventas" },
  { value: "catalog", label: "Catálogo" },
  { value: "customers", label: "Clientes" },
  { value: "settings", label: "Ajustes" },
] as const;

export type PosActivityFilter = (typeof POS_ACTIVITY_FILTERS)[number]["value"];

/** El POS guarda el dinero en centavos. */
export function centsToPesos(cents: number | null | undefined): number | null {
  return cents == null ? null : cents / 100;
}
