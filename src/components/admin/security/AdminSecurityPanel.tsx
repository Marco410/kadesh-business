"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import {
  Alert02Icon,
  Search01Icon,
  SecurityBlockIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { Routes } from "kadesh/core/routes";
import { cn } from "kadesh/utils/cn";
import { formatDate, formatDateShort } from "kadesh/utils/format-date";
import { AppChip } from "../activity/ActivityContext";
import { toneChip } from "../activity/activityStyles";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "../analytics/analyticsStyles";
import { HAIRLINE_LIST_CLASS, NAME_BUTTON_CLASS } from "../clients/clientsStyles";
import { ADMIN_TABS } from "../constants";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  adminInputClass,
  adminLabelClass,
  formatPersonName,
} from "../ui";
import { BlockIpButton, UnblockIpButton } from "./BlockIpButton";
import {
  ADMIN_SECURITY_QUERY,
  SECURITY_RANGES,
  parseSecurityRange,
  type AdminSecurityResponse,
} from "./security-queries";

const TH = `${TH_BASE_CLASS} px-3 py-2.5`;
const TD = `${TD_BASE_CLASS} px-3 py-3 align-middle`;

/** IP in mono, quiet ink link to Actividad filtered by that IP. */
function IpCell({ ip }: { ip: string }) {
  return (
    <Link
      href={Routes.panelAdminTab(ADMIN_TABS.ACTIVITY, { ip })}
      className={cn(
        "rounded-sm font-k-mono text-[0.8rem] font-medium tabular-nums text-dash-ink underline-offset-2 hover:underline [overflow-wrap:anywhere]",
        FOCUS_RING_CLASS,
      )}
      title="Ver todo lo que pasó desde esta IP"
    >
      {ip}
    </Link>
  );
}

function BlockedBadge() {
  return <span className={cn(toneChip("red"), "ml-2 align-[1px]")}>Bloqueada</span>;
}

/** Count in Inter Tight. */
function CountCell({ value }: { value: number }) {
  return (
    <span className="font-k-display text-[15px] font-semibold tracking-[-0.01em] tabular-nums text-dash-ink">
      {value.toLocaleString("es-MX")}
    </span>
  );
}

/** Bloquear una IP escrita a mano (p. ej. la de un correo de abuso). */
function ManualBlock() {
  const [ip, setIp] = useState("");
  const value = ip.trim();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1">
        <label htmlFor="manual-block-ip" className={adminLabelClass}>
          Bloquear una IP
        </label>
        <input
          id="manual-block-ip"
          value={ip}
          onChange={(event) => setIp(event.target.value)}
          placeholder="187.192.209.183"
          inputMode="decimal"
          className={cn(adminInputClass, "font-k-mono")}
        />
      </div>
      {value ? (
        <BlockIpButton ip={value} variant="danger-outline" size="md" label="Bloquear" onDone={() => setIp("")} />
      ) : null}
    </div>
  );
}

/**
 * Seguridad: quién se pasó de los límites contra abuso, desde qué IPs se crean varias cuentas y
 * qué IPs están bloqueadas. Las IPs llevan a Actividad filtrada por esa IP.
 */
export default function AdminSecurityPanel() {
  const { searchParams, setParams, openPerson } = useAdminNavigation();
  const rangeSlug = parseSecurityRange(searchParams.get("rango"));
  const days = SECURITY_RANGES.find((range) => range.value === rangeSlug)?.days ?? 7;
  const { data, loading, error } = useQuery<AdminSecurityResponse>(ADMIN_SECURITY_QUERY, {
    variables: { days },
    fetchPolicy: "cache-and-network",
  });

  const summary = data?.adminSecuritySummary;
  const blockedIps = data?.adminBlockedIps ?? [];

  return (
    <div className="flex flex-col gap-4">
      {/* The page header already shows the «Seguridad» title; only the how-to line stays. Table shells are `relative` so the sr-only «Acciones» header cannot widen the page. */}
      <p className="max-w-3xl text-sm text-dash-muted">
        Límites contra abuso (logins, registros, reportes, comentarios, reseñas, contacto y
        veterinarias), sondeos de la API, IPs con varias cuentas nuevas e IPs bloqueadas. Cuando alguien se pasa de un
        límite varias veces, te llega un aviso a la campana.
      </p>

      <AdminFilterChips
        label="Periodo"
        options={SECURITY_RANGES.map(({ value, label }) => ({ value, label }))}
        value={rangeSlug}
        onChange={(value) => setParams({ rango: value === "7d" ? null : value })}
      />

      {error ? <AdminErrorState message="No se pudo cargar Seguridad." /> : null}
      {loading && !data ? <AdminLoadingRows rows={6} /> : null}

      {summary ? (
        /* Color layer: limits amber (Seguridad), blocked IPs red, shared-IP accounts violet (Personas). */
        <AdminStatStrip ariaLabel="Resumen de seguridad" columns="grid-cols-2 lg:grid-cols-4">
          <AdminStatTile
            bare
            label="Sondeos de la API"
            icon={Search01Icon}
            iconTone="red"
            value={summary.probes.length}
            tone={summary.probes.length ? "danger" : "default"}
          />
          <AdminStatTile
            bare
            label="Límites rebasados"
            icon={Alert02Icon}
            iconTone="amber"
            value={summary.rateLimited.length}
            tone={summary.rateLimited.length ? "warning" : "default"}
          />
          <AdminStatTile
            bare
            label="IPs con varias cuentas nuevas"
            icon={UserMultipleIcon}
            iconTone="violet"
            value={summary.signupIps.length}
          />
          <AdminStatTile
            bare
            label="IPs bloqueadas"
            icon={SecurityBlockIcon}
            iconTone="red"
            value={summary.blockedCount}
            tone={summary.blockedCount ? "danger" : "default"}
          />
        </AdminStatStrip>
      ) : null}

      {summary ? (
        <>
          <AdminSectionCard
            title="Sondeos de la API"
            description="Una IP que probó muchas consultas distintas que no existen o no le tocan. Cada una es un solo incidente; se bloquea 1 hora sola, salvo que la use un admin o mucha gente."
            icon={Search01Icon}
            tone="red"
            index={1}
          >
            {summary.probes.length === 0 ? (
              <p className="text-sm text-dash-soft">Nadie sondeó la API en el periodo.</p>
            ) : (
              <div className={cn(TABLE_WRAP_CLASS, "relative")}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className={TH}>IP</th>
                      <th className={cn(TH, "hidden md:table-cell")}>Qué probó</th>
                      <th className={cn(TH, "text-right")}>Rechazos</th>
                      <th className={cn(TH, "hidden text-right sm:table-cell")}>Cuentas</th>
                      <th className={cn(TH, "hidden lg:table-cell")}>Cuándo</th>
                      <th className={TH}>
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.probes.map((probe) => (
                      <tr key={probe.ip} className={ROW_CLASS}>
                        <td className={cn(TD, "min-w-[8.5rem]")}>
                          <IpCell ip={probe.ip} />
                          {probe.blocked ? <BlockedBadge /> : null}
                        </td>
                        <td className={cn(TD, "hidden max-w-[20rem] md:table-cell")}>
                          <div className="flex flex-wrap gap-1">
                            {probe.apps.map((app) => (
                              <AppChip key={app} app={app} />
                            ))}
                          </div>
                          <p className="mt-1 line-clamp-2 break-words font-k-mono text-[0.7rem] text-dash-muted">
                            {probe.operations.join(", ")}
                          </p>
                        </td>
                        <td className={cn(TD, "text-right")}>
                          <CountCell value={probe.attempts} />
                          <span className="block text-[11px] text-dash-faint">
                            {probe.distinctCount.toLocaleString("es-MX")} distintos
                          </span>
                        </td>
                        <td className={cn(TD, "hidden text-right sm:table-cell")}>
                          <CountCell value={probe.accounts} />
                        </td>
                        <td className={cn(TD, "hidden whitespace-nowrap text-dash-soft lg:table-cell")}>
                          {formatDate(probe.firstAt)}
                          <span className="block text-xs text-dash-faint">a {formatDate(probe.lastAt)}</span>
                        </td>
                        <td className={cn(TD, "text-right")}>
                          {!probe.blocked ? <BlockIpButton ip={probe.ip} /> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminSectionCard>

          <AdminSectionCard title="Límites rebasados" icon={Alert02Icon} tone="amber" index={2}>
            {summary.rateLimited.length === 0 ? (
              <AdminEmptyState
                title="Nadie se pasó de los límites"
                description="Cuando alguien haga demasiados intentos, aparece aquí."
              />
            ) : (
              <div className={cn(TABLE_WRAP_CLASS, "relative")}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className={TH}>IP</th>
                      <th className={TH}>Límite</th>
                      <th className={cn(TH, "hidden md:table-cell")}>Persona</th>
                      <th className={cn(TH, "text-right")}>Veces</th>
                      <th className={cn(TH, "hidden lg:table-cell")}>Última vez</th>
                      <th className={TH}>
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.rateLimited.map((hit) => (
                      <tr key={`${hit.ip}|${hit.rule}|${hit.actor?.id ?? ""}`} className={ROW_CLASS}>
                        <td className={cn(TD, "min-w-[8.5rem]")}>
                          {hit.ip ? <IpCell ip={hit.ip} /> : "—"}
                          {hit.blocked ? <BlockedBadge /> : null}
                        </td>
                        <td className={TD}>
                          <span className={toneChip("amber")}>{hit.ruleLabel}</span>
                        </td>
                        <td className={cn(TD, "hidden md:table-cell")}>
                          {hit.actor ? (
                            <button
                              type="button"
                              onClick={() => openPerson(hit.actor!.id, null)}
                              className={NAME_BUTTON_CLASS}
                            >
                              {formatPersonName(hit.actor.name, hit.actor.lastName)}
                            </button>
                          ) : (
                            <span className="text-dash-faint">Sin sesión</span>
                          )}
                        </td>
                        <td className={cn(TD, "text-right")}>
                          <CountCell value={hit.count} />
                        </td>
                        <td className={cn(TD, "hidden whitespace-nowrap text-dash-soft lg:table-cell")}>
                          {formatDate(hit.lastAt)}
                        </td>
                        <td className={cn(TD, "text-right")}>
                          {hit.ip && !hit.blocked ? <BlockIpButton ip={hit.ip} /> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminSectionCard>

          <AdminSectionCard
            title="IPs con varias cuentas nuevas"
            description="Dos o más registros desde la misma IP en el periodo. Puede ser una familia o una oficina; muchas cuentas seguidas suelen ser bots o multicuentas."
            icon={UserMultipleIcon}
            tone="violet"
            index={3}
          >
            {summary.signupIps.length === 0 ? (
              <p className="text-sm text-dash-soft">Ninguna IP creó varias cuentas en el periodo.</p>
            ) : (
              <div className={cn(TABLE_WRAP_CLASS, "relative")}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className={TH}>IP</th>
                      <th className={cn(TH, "text-right")}>Cuentas</th>
                      <th className={cn(TH, "hidden sm:table-cell")}>Última</th>
                      <th className={TH}>
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.signupIps.map((row) => (
                      <tr key={row.ip} className={ROW_CLASS}>
                        <td className={cn(TD, "min-w-[8.5rem]")}>
                          <IpCell ip={row.ip} />
                          {row.blocked ? <BlockedBadge /> : null}
                        </td>
                        <td className={cn(TD, "text-right")}>
                          <CountCell value={row.accounts} />
                        </td>
                        <td className={cn(TD, "hidden whitespace-nowrap text-dash-soft sm:table-cell")}>
                          {formatDate(row.lastAt)}
                        </td>
                        <td className={cn(TD, "text-right")}>
                          {!row.blocked ? <BlockIpButton ip={row.ip} /> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminSectionCard>
        </>
      ) : null}

      <AdminSectionCard
        title={`IPs bloqueadas${summary ? ` (${summary.blockedCount})` : ""}`}
        icon={SecurityBlockIcon}
        tone="red"
        index={4}
      >
        <ManualBlock />
        {blockedIps.length === 0 ? (
          data ? <p className="mt-4 text-sm text-dash-soft">No hay IPs bloqueadas.</p> : null
        ) : (
          <ul className={cn(HAIRLINE_LIST_CLASS, "mt-4 border-t border-dash-line")}>
            {blockedIps.map((row) => (
              <li key={row.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  {/* Active block red; an expired one gray. */}
                  <ToneIcon icon={SecurityBlockIcon} tone={row.active ? "red" : "gray"} className="mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm">
                      <IpCell ip={row.ip} />
                      {!row.active ? <span className={cn(toneChip("gray"), "ml-2 align-[1px]")}>Vencido</span> : null}
                    </p>
                    {row.reason ? <p className="mt-0.5 text-xs text-dash-muted">{row.reason}</p> : null}
                    <p className="mt-0.5 font-k-mono text-[0.7rem] text-dash-faint">
                      {row.expiresAt ? `Hasta ${formatDateShort(row.expiresAt, true)}` : "Indefinido"} · desde{" "}
                      {formatDateShort(row.createdAt, false)}
                      {row.createdBy ? ` · ${formatPersonName(row.createdBy.name, row.createdBy.lastName)}` : ""}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 pl-[38px] sm:pl-0">
                  <UnblockIpButton ip={row.ip} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </AdminSectionCard>
    </div>
  );
}
