"use client";

import { useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Invoice01Icon, Money03Icon, PencilEdit02Icon, UserIcon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "../errors";
import { AdminButton, AdminDefinitionList, AdminDrawer, AdminErrorState, AdminLoadingRows, AdminSectionCard, adminButtonClass, adminInputClass, adminLabelClass, adminSelectClass, formatMoney } from "../ui";
import { centsToPesos } from "./constants";
import {
  ADMIN_INSTALLATION_QUERY,
  ADMIN_QUOTE_INSTALLATION_MUTATION,
  ADMIN_UPDATE_INSTALLATION_MUTATION,
  INSTALLATION_STATUSES,
  LOW_MARGIN_BPS,
  centsToText,
  marginText,
  textToCents,
  type AdminInstallation,
  type QuotedLine,
} from "./installations";
import { hintClass } from "./posStyles";

const money = (cents: number) => formatMoney(centsToPesos(cents), "MXN");

/** One request: contact, what they chose, and what Kadesh earns. All amounts are the saved copies. */
export default function AdminPosInstallationDrawer({ requestId, onClose, onChanged }: { requestId: string | null; onClose: () => void; onChanged: () => void }) {
  const { data, error } = useQuery<{ installationRequest: AdminInstallation | null }>(ADMIN_INSTALLATION_QUERY, {
    variables: { id: requestId ?? "" },
    skip: !requestId,
    fetchPolicy: "cache-and-network",
  });
  const [update, { loading: saving }] = useMutation(ADMIN_UPDATE_INSTALLATION_MUTATION);
  const request = data?.installationRequest ?? null;
  const quoted = request?.quotedLines ?? [];
  const pending = (request?.breakdown ?? []).filter((line) => line.amountCents === null);
  const missing = pending.filter((line) => !quoted.some((q) => q.key === line.key));

  const changeStatus = async (status: string) => {
    try {
      await update({ variables: { id: requestId, data: { status } } });
      onChanged();
    } catch (err) {
      sileo.error({ title: "No se pudo cambiar el estado", description: adminErrorText(err, "Intenta de nuevo.") });
    }
  };

  return (
    <AdminDrawer
      open={Boolean(requestId)}
      onClose={onClose}
      ariaLabel="Solicitud de instalación"
      title={<span className="font-k-display [overflow-wrap:anywhere]">{request?.name ?? "Solicitud"}</span>}
      subtitle={request ? `${request.businessType} · ${request.city}` : undefined}
    >
      {error && !data ? (
        <AdminErrorState message="No se pudo cargar esta solicitud." />
      ) : !data ? (
        <AdminLoadingRows rows={5} />
      ) : !request ? (
        <AdminErrorState message="Esta solicitud ya no existe." />
      ) : (
        <div className="flex flex-col gap-4">
          <AdminSectionCard title="Contacto" icon={UserIcon} tone="blue">
            <div className="flex flex-col gap-4">
              <div className="grid items-end gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="installation-status" className={adminLabelClass}>
                    Estado
                  </label>
                  <select id="installation-status" className={adminSelectClass} value={request.status} disabled={saving} onChange={(e) => void changeStatus(e.target.value)}>
                    {INSTALLATION_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <a href={`https://wa.me/${request.whatsapp}`} target="_blank" rel="noopener noreferrer" className={adminButtonClass({ variant: "dark" })}>
                  <HugeiconsIcon icon={WhatsappIcon} size={18} aria-hidden />
                  Escribir por WhatsApp
                </a>
              </div>
              <AdminDefinitionList
                columns={2}
                items={[
                  { label: "WhatsApp", value: `+${request.whatsapp}` },
                  { label: "Horario preferido", value: request.preferredSchedule || "—" },
                  { label: "Recibida", value: formatDateShort(request.createdAt) },
                  { label: "Origen", value: [request.source, request.attribution?.utm_campaign].filter(Boolean).join(" · ") || "—" },
                ]}
              />
              {request.comments ? <p className="whitespace-pre-wrap rounded-[14px] bg-dash-surface-2 px-3.5 py-3 text-sm text-dash-soft [overflow-wrap:anywhere]">{request.comments}</p> : null}
            </div>
          </AdminSectionCard>

          <AdminSectionCard title="Lo que pidió" icon={Invoice01Icon} tone="green" description={`Con los precios de la versión ${request.pricingVersion}. Cambiar los precios no altera esta solicitud.`}>
            <Lines lines={(request.breakdown ?? []).map((line) => ({ ...line, amountCents: line.amountCents ?? quoted.find((q) => q.key === line.key)?.priceCents ?? null }))} />
            <TotalRow label="Total" value={`${money(request.totalCents)}${missing.length ? " + conceptos por cotizar" : ""}`} />
          </AdminSectionCard>

          {pending.length ? (
            <AdminSectionCard title="Conceptos por cotizar" icon={PencilEdit02Icon} tone="amber" description="Pon el precio final y lo que te cuesta. El total y la ganancia se recalculan. Vacío = sigue por cotizar.">
              <QuoteForm key={request.id} requestId={request.id} pending={pending} quoted={quoted} />
            </AdminSectionCard>
          ) : null}

          <AdminSectionCard title="Costo y ganancia" icon={Money03Icon} tone="violet" description="Solo lo ve el equipo de Kadesh.">
            <Lines lines={[...(request.costBreakdown ?? []), ...quoted.map((q) => ({ key: q.key, label: q.label, amountCents: q.costCents }))]} />
            <TotalRow label="Costo" value={money(request.costCents)} />
            <TotalRow label={request.isProfitPartial ? "Ganancia parcial" : "Ganancia"} value={`${money(request.profitCents)} · ${marginText(request.marginBps)}`} strong />
            {request.marginBps < LOW_MARGIN_BPS ? (
              <Hint tone="danger">La ganancia está por debajo de {marginText(LOW_MARGIN_BPS)} del total.</Hint>
            ) : null}
            {request.isProfitPartial ? <Hint tone="warning">Falta cotizar: {missing.map((line) => line.label).join(", ")}. Ni su precio ni su costo están en estas cifras.</Hint> : null}
          </AdminSectionCard>
        </div>
      )}
    </AdminDrawer>
  );
}

/** The answer carries the id, so Apollo updates the drawer and the row of the list. */
function QuoteForm({ requestId, pending, quoted }: { requestId: string; pending: Array<{ key: string; label: string }>; quoted: QuotedLine[] }) {
  const [draft, setDraft] = useState<Record<string, { price: string; cost: string }>>(() =>
    Object.fromEntries(
      pending.map(({ key }) => {
        const line = quoted.find((q) => q.key === key);
        return [key, { price: centsToText(line?.priceCents), cost: centsToText(line?.costCents) }];
      }),
    ),
  );
  const [save, { loading }] = useMutation(ADMIN_QUOTE_INSTALLATION_MUTATION);
  const filled = pending.filter(({ key }) => draft[key].price.trim() || draft[key].cost.trim());
  const invalid = filled.some(({ key }) => textToCents(draft[key].price) === null || textToCents(draft[key].cost) === null);

  const submit = async () => {
    try {
      await save({ variables: { id: requestId, lines: filled.map(({ key }) => ({ key, priceCents: textToCents(draft[key].price), costCents: textToCents(draft[key].cost) })) } });
      sileo.success({ title: "Cotización guardada" });
    } catch (err) {
      sileo.error({ title: "No se pudo guardar", description: adminErrorText(err, "Intenta de nuevo.") });
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalid) void submit();
      }}
    >
      {pending.map(({ key, label }) => (
        <fieldset key={key} className="grid grid-cols-2 gap-x-3">
          <legend className="mb-1.5 text-sm font-medium text-dash-ink">{label}</legend>
          {(["price", "cost"] as const).map((field) => (
            <div key={field}>
              <label htmlFor={`quote-${key}-${field}`} className={adminLabelClass}>
                {field === "price" ? "Precio" : "Costo"}
              </label>
              <input
                id={`quote-${key}-${field}`}
                inputMode="decimal"
                value={draft[key][field]}
                onChange={(e) => setDraft((d) => ({ ...d, [key]: { ...d[key], [field]: e.target.value } }))}
                className={cn(adminInputClass, "tabular-nums")}
              />
            </div>
          ))}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-tint-red-fg" role={invalid ? "alert" : undefined}>
          {invalid ? "Escribe precio y costo (0 si no te cuesta)." : ""}
        </span>
        <AdminButton type="submit" variant="dark" disabled={loading || invalid}>
          {loading ? "Guardando..." : "Guardar cotización"}
        </AdminButton>
      </div>
    </form>
  );
}

function Lines({ lines }: { lines: Array<{ key: string; label: string; amountCents: number | null }> }) {
  return (
    <ul className="divide-y divide-dash-line text-sm text-dash-soft">
      {lines.map((line) => (
        <li key={line.key} className="flex items-baseline justify-between gap-4 py-2">
          <span className="min-w-0">{line.label}</span>
          <span className="shrink-0 tabular-nums text-dash-ink">{line.amountCents === null ? "Por cotizar" : money(line.amountCents)}</span>
        </li>
      ))}
    </ul>
  );
}

function TotalRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <p className={cn("flex flex-wrap items-baseline justify-between gap-x-4 border-t border-dash-line pt-3 mt-1 pb-1 font-k-display font-semibold text-dash-ink", strong && "text-lg")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </p>
  );
}

function Hint({ tone, children }: { tone: "warning" | "danger"; children: ReactNode }) {
  return (
    <p className={cn(hintClass(tone), "mt-3")}>
      <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
