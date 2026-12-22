"use client";

import { useQuery } from "@apollo/client";
import { Calendar03Icon, Rocket01Icon } from "@hugeicons/core-free-icons";
import { TONE_FILL_CLASS, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { ANALYTICS_DAY_OPTIONS, parseAnalyticsDays } from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
} from "../ui";
import { monthLabel } from "../clients/company/format";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import {
  ADMIN_ACTIVATION_FUNNEL_QUERY,
  type AdminActivationFunnelResponse,
} from "./analytics-queries";
import { adminErrorText } from "../errors";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analyticsStyles";

/**
 * Color layer: each step in the tone of its subject (keys from the back's `adminActivationFunnel`).
 * Quotation goes violet, not amber: amber-fg and orange-fg bars side by side read as one color.
 */
const STEP_TONE: Record<string, AppTone> = {
  signup: "teal",
  profile: "gray",
  extraction: "orange",
  contact: "blue",
  quotation: "violet",
  paid: "green",
};

function formatDays(days: number | null) {
  if (days == null) return null;
  if (days < 1) return "el mismo día";
  const rounded = Math.round(days);
  return `${rounded} día${rounded === 1 ? "" : "s"} (mediana)`;
}

const pct = (part: number, total: number) => (total ? `${Math.round((part / total) * 100)}%` : "—");

/**
 * De las empresas que se registraron en el periodo, cuántas llegaron a cada paso. Cada paso se
 * cuenta por separado (hay quien paga sin cotizar), así que no siempre baja de uno a otro.
 */
export default function ActivationPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const days = parseAnalyticsDays(searchParams.get("dias"));
  const { data, loading, error } = useQuery<AdminActivationFunnelResponse>(
    ADMIN_ACTIVATION_FUNNEL_QUERY,
    { variables: { input: { days: Number(days) } }, fetchPolicy: "cache-and-network" },
  );
  const funnel = data?.adminActivationFunnel;

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide>
        De las empresas que se registraron en el periodo, qué parte llegó a cada paso y cuánto
        tardó. Un paso con porcentaje bajo es donde se atoran: ahí conviene ayudarles (tutorial,
        llamada, correo). Las más recientes han tenido menos tiempo: compáralas por mes abajo.
      </ViewGuide>
      <AdminFilterChips
        label="Registradas en"
        options={[...ANALYTICS_DAY_OPTIONS]}
        value={days}
        onChange={(value) => setParams({ dias: value === "90" ? null : value })}
      />

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && !funnel ? (
        <AdminLoadingRows rows={6} />
      ) : !funnel || funnel.cohortSize === 0 ? (
        <AdminEmptyState
          title="No hay registros en este periodo"
          description="Elige un periodo más largo."
        />
      ) : (
        <>
          <AdminSectionCard
            title="Pasos de activación"
            help={HELP.activation}
            icon={Rocket01Icon}
            tone="teal"
            description={`${funnel.cohortSize} empresa${funnel.cohortSize === 1 ? "" : "s"} registrada${funnel.cohortSize === 1 ? "" : "s"}.`}
          >
            <ol className="flex flex-col gap-3">
              {funnel.steps.map((step) => (
                <li key={step.key}>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="text-sm font-medium text-dash-ink">{step.label}</span>
                    <span className="text-sm tabular-nums text-dash-muted">
                      <strong className="font-k-display text-dash-ink">{Math.round(step.pct)}%</strong> ·{" "}
                      {step.companies}
                      {step.key !== "signup" && formatDays(step.medianDays) ? ` · ${formatDays(step.medianDays)}` : ""}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-dash-surface-2">
                    <div
                      className={cn("h-full rounded-full", TONE_FILL_CLASS[STEP_TONE[step.key] ?? "teal"])}
                      style={{ width: `${Math.max(step.pct, step.companies > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-dash-faint">
              Primer contacto = registró una actividad, mandó un WhatsApp o movió un lead de etapa.
              Pagó = cobro exitoso (plan o recarga) o plan con costo activo.
            </p>
          </AdminSectionCard>

          <AdminSectionCard
            title="Por mes de registro"
            description="Cuántas de cada mes llegaron a cada paso."
            help={HELP.activationByMonth}
            icon={Calendar03Icon}
            tone="teal"
          >
            <div className={TABLE_WRAP_CLASS}>
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr>
                    <th className={TH_CLASS}>Mes</th>
                    <th className={TH_CLASS}>Registradas</th>
                    <th className={TH_CLASS}>Extracción</th>
                    <th className={TH_CLASS}>Contacto</th>
                    <th className={TH_CLASS}>Cotización</th>
                    <th className={TH_CLASS}>Pagó</th>
                  </tr>
                </thead>
                <tbody>
                  {funnel.byMonth.map((row) => {
                    const [year, month] = row.month.split("-").map(Number);
                    return (
                      <tr key={row.month} className={ROW_CLASS}>
                        <td className={cn(TD_CLASS, "whitespace-nowrap capitalize text-dash-ink")}>
                          {monthLabel(year, month)}
                        </td>
                        <td className={cn(TD_CLASS, "tabular-nums text-dash-ink")}>{row.companies}</td>
                        {[row.extraction, row.contact, row.quotation, row.paid].map((value, index) => (
                          <td key={index} className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-muted")}>
                            <span className="text-dash-ink">{pct(value, row.companies)}</span>{" "}
                            <span className="text-xs">({value})</span>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AdminSectionCard>
        </>
      )}
    </div>
  );
}
