"use client";

import { useQuery } from "@apollo/client";
import { Building06Icon, CheckmarkCircle02Icon, DollarCircleIcon, Link01Icon, Megaphone01Icon, Route01Icon, WebDesign01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { ANALYTICS_DAY_OPTIONS, parseAnalyticsDays } from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  formatCredits,
} from "../ui";
import {
  ADMIN_ACQUISITION_QUERY,
  type AdminAcquisitionResponse,
  type AdminAcquisitionRow,
} from "./analytics-queries";
import { HELP } from "./help";
import ViewGuide from "./ViewGuide";
import { adminErrorText } from "../errors";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analyticsStyles";

const pct = (part: number, total: number) => (total ? `${Math.round((part / total) * 100)}%` : "—");

function AcquisitionTable({
  rows,
  keyLabel,
  empty,
}: {
  rows: AdminAcquisitionRow[];
  keyLabel: string;
  empty: string;
}) {
  if (rows.length === 0) return <p className="text-sm text-dash-faint">{empty}</p>;
  return (
    <div className={TABLE_WRAP_CLASS}>
      <table className="w-full min-w-[420px] text-left text-sm">
        <thead>
          <tr>
            <th className={TH_CLASS}>{keyLabel}</th>
            <th className={TH_CLASS}>Empresas</th>
            <th className={TH_CLASS}>Extrajeron</th>
            <th className={TH_CLASS}>Pagaron</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className={ROW_CLASS}>
              <td className={cn(TD_CLASS, "max-w-[16rem] truncate text-dash-ink")} title={row.key}>
                {row.key}
              </td>
              <td className={cn(TD_CLASS, "tabular-nums text-dash-ink")}>{row.companies}</td>
              <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-muted")}>
                {pct(row.activated, row.companies)} <span className="text-xs">({row.activated})</span>
              </td>
              <td className={cn(TD_CLASS, "whitespace-nowrap tabular-nums text-dash-muted")}>
                <span className="font-semibold text-tint-green-fg">{pct(row.paid, row.companies)}</span>{" "}
                <span className="text-xs">({row.paid})</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * De dónde llegan las empresas (primer contacto guardado al registrarse) y cuáles terminan
 * usando y pagando. Las registradas antes de medir esto salen como "Sin dato".
 */
export default function AcquisitionPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const days = parseAnalyticsDays(searchParams.get("dias"));
  const { data, loading, error } = useQuery<AdminAcquisitionResponse>(ADMIN_ACQUISITION_QUERY, {
    variables: { input: { days: Number(days) } },
    fetchPolicy: "cache-and-network",
  });
  const acquisition = data?.adminAcquisition;

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide>
        De dónde llegan las empresas que se registran y cuáles terminan usando y pagando. Compara
        canales por &quot;Pagaron&quot;, no solo por cuántas empresas traen: un canal con muchos
        registros que no pagan cuesta más de lo que deja.
      </ViewGuide>
      <AdminFilterChips
        label="Registradas en"
        options={[...ANALYTICS_DAY_OPTIONS]}
        value={days}
        onChange={(value) => setParams({ dias: value === "90" ? null : value })}
      />

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && !acquisition ? (
        <AdminLoadingRows rows={6} />
      ) : !acquisition || acquisition.companies === 0 ? (
        <AdminEmptyState title="No hay registros en este periodo" description="Elige un periodo más largo." />
      ) : (
        <>
          <AdminStatStrip ariaLabel="Registros del periodo" columns="grid-cols-2 sm:grid-cols-3">
            <AdminStatTile bare icon={Building06Icon} iconTone="violet" label="Empresas registradas" value={formatCredits(acquisition.companies)} />
            <AdminStatTile
              bare
              icon={Link01Icon}
              iconTone="teal"
              label="Con origen guardado"
              help={HELP.acquisitionWithData}
              value={pct(acquisition.withData, acquisition.companies)}
              hint={`${acquisition.withData} de ${acquisition.companies}`}
            />
            <AdminStatTile
              bare
              icon={DollarCircleIcon}
              iconTone="green"
              tone="success"
              label="Pagaron"
              help={HELP.acquisitionPaid}
              value={pct(
                acquisition.channels.reduce((sum, row) => sum + row.paid, 0),
                acquisition.companies,
              )}
            />
          </AdminStatStrip>

          <AdminSectionCard title="Por canal" help={HELP.acquisitionChannels} icon={Route01Icon} tone="teal">
            <AcquisitionTable rows={acquisition.channels} keyLabel="Canal" empty="Sin registros." />
          </AdminSectionCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
            <AdminSectionCard title="Página de entrada" description="Primera página que vieron (sin parámetros)." help={HELP.acquisitionLandings} icon={WebDesign01Icon} tone="blue">
              <AcquisitionTable
                rows={acquisition.landings}
                keyLabel="Página"
                empty="Todavía no hay registros con página de entrada."
              />
            </AdminSectionCard>
            <AdminSectionCard title="Campañas" description="utm_campaign de los enlaces." help={HELP.acquisitionCampaigns} icon={Megaphone01Icon} tone="orange">
              <AcquisitionTable
                rows={acquisition.campaigns}
                keyLabel="Campaña"
                empty="Ningún registro llegó con utm_campaign."
              />
            </AdminSectionCard>
          </div>
        </>
      )}
    </div>
  );
}
