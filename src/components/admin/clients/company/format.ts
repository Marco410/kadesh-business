import {
  PIPELINE_STATUS,
  QUOTATION_STATUS_OPTIONS,
  QUOTATION_STATUS_TONE,
  type QuotationStatus,
} from "kadesh/constants/constans";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";

const PIPELINE_ORDER: string[] = Object.values(PIPELINE_STATUS);

/** "01 - Detectado" → "Detectado". */
export function pipelineLabel(status: string | null | undefined): string {
  if (!status) return "Sin etapa";
  return status.replace(/^\d+\s*-\s*/, "");
}

/** Ordena conteos por el orden del pipeline (las etapas desconocidas al final). */
export function sortByPipeline<T extends { key: string }>(rows: T[]): T[] {
  const index = (key: string) => {
    const i = PIPELINE_ORDER.indexOf(key);
    return i === -1 ? PIPELINE_ORDER.length : i;
  };
  return [...rows].sort((a, b) => index(a.key) - index(b.key));
}

export function quotationStatusLabel(status: string | null | undefined): string {
  return QUOTATION_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status ?? "—";
}

/** Color layer: same tint as the customer panel (`QUOTATION_STATUS_TONE`); unknown → gray. */
export function quotationStatusClass(status: string | null | undefined): string {
  const tone = status ? QUOTATION_STATUS_TONE[status as QuotationStatus] : undefined;
  return TONE_TILE_CLASS[tone ?? "gray"];
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month - 1] ?? month} ${year}`;
}

/** Junta una serie diaria en barras semanales (de la más vieja a la más nueva). */
export function weeklyBuckets(days: Array<{ date: string; value: number }>) {
  const buckets: Array<{ weekStart: string; label: string; count: number }> = [];
  for (let i = days.length; i > 0; i -= 7) {
    const chunk = days.slice(Math.max(0, i - 7), i);
    if (!chunk.length) continue;
    const start = chunk[0].date;
    const date = new Date(`${start}T12:00:00`);
    buckets.unshift({
      weekStart: start,
      label: date.toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
      count: chunk.reduce((sum, day) => sum + day.value, 0),
    });
  }
  return buckets;
}

/** Días transcurridos desde una fecha (para alertas de inactividad). */
export function daysSince(value: string | null | undefined): number | null {
  if (!value) return null;
  const ms = Date.now() - new Date(value).getTime();
  return Number.isFinite(ms) ? Math.floor(ms / 86_400_000) : null;
}

/** Días que faltan para una fecha `YYYY-MM-DD` (negativo si ya pasó). */
export function daysUntil(value: string | null | undefined): number | null {
  if (!value) return null;
  const target = new Date(value.includes("T") ? value : `${value}T23:59:59`);
  const ms = target.getTime() - Date.now();
  return Number.isFinite(ms) ? Math.ceil(ms / 86_400_000) : null;
}

export function stripeCustomerUrl(customerId: string): string {
  return `https://dashboard.stripe.com/customers/${customerId}`;
}

/**
 * Lo más reciente entre el último login y el último latido del panel. La sesión dura 30 días:
 * alguien puede usar el panel a diario sin volver a iniciar sesión.
 */
export function lastAccessAt(
  lastLoginAt: string | null | undefined,
  lastSeenAt: string | null | undefined,
): string | null {
  if (!lastLoginAt) return lastSeenAt ?? null;
  if (!lastSeenAt) return lastLoginAt;
  return new Date(lastSeenAt) > new Date(lastLoginAt) ? lastSeenAt : lastLoginAt;
}

/** 95 → "1 h 35 min"; 40 → "40 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
