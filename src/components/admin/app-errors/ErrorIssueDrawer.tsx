"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { describeUserAgent } from "kadesh/utils/user-agent";
import ActivityTimeline from "../activity/ActivityTimeline";
import { AppChip } from "../activity/ActivityContext";
import { errorKindStyle } from "../activity/activityStyles";
import { useActivityFeed } from "../activity/useActivityFeed";
import { ACTIVITY_APP_LABELS, pageLabel } from "../constants";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminButton,
  AdminDrawer,
  adminLabelClass,
  adminTextareaClass,
  formatPersonName,
} from "../ui";
import {
  ADMIN_SET_ERROR_ISSUE_STATUS_MUTATION,
  ERROR_ISSUE_STATUS_LABELS,
  errorOriginLabel,
  type AdminErrorIssue,
  type ErrorIssueStatus,
} from "./app-errors-queries";
import { ErrorStatusPill } from "./ErrorStatusPill";

type StatusResult = { adminSetErrorIssueStatus: { success: boolean; message: string } };

/** Sistema y navegador más comunes del error (de los user agents agrupados). */
function deviceBreakdown(userAgents: AdminErrorIssue["userAgents"]) {
  const totals = new Map<string, number>();
  for (const ua of userAgents) {
    const info = describeUserAgent(ua.key);
    const label = [info.os, info.browser].filter(Boolean).join(" · ") || "Desconocido";
    totals.set(label, (totals.get(label) ?? 0) + ua.count);
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1]);
}

function Occurrences({ fingerprint }: { fingerprint: string }) {
  const { openPerson, openCompany } = useAdminNavigation();
  const input = useMemo(() => ({ fingerprint, types: ["errors" as const], take: 15 }), [fingerprint]);
  const feed = useActivityFeed(input);
  return (
    <ActivityTimeline
      items={feed.items}
      loading={feed.loading}
      error={feed.error}
      hasMore={feed.hasMore}
      loadingMore={feed.loadingMore}
      onLoadMore={feed.loadMore}
      onOpenPerson={(userId, companyId) => openPerson(userId, companyId)}
      onOpenCompany={(companyId) => openCompany(companyId)}
      emptyTitle="Sin ocurrencias en el periodo"
      emptyDescription="Las ocurrencias de este error aparecen aquí."
      bare
    />
  );
}

/** Detalle de un error agrupado: qué es, a quién le pasó, desde dónde y qué se decidió. */
export default function ErrorIssueDrawer({
  issue,
  onClose,
  onChanged,
}: {
  issue: AdminErrorIssue | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [note, setNote] = useState("");
  const [setStatus, { loading }] = useMutation<StatusResult>(ADMIN_SET_ERROR_ISSUE_STATUS_MUTATION);

  const change = async (status: ErrorIssueStatus) => {
    if (!issue) return;
    try {
      const { data } = await setStatus({
        variables: {
          fingerprint: issue.fingerprint,
          status,
          ...(note.trim() ? { note: note.trim() } : {}),
        },
      });
      const outcome = data?.adminSetErrorIssueStatus;
      if (!outcome?.success) {
        sileo.error({ title: outcome?.message ?? "No se pudo cambiar el estado" });
        return;
      }
      sileo.success({ title: `Error ${ERROR_ISSUE_STATUS_LABELS[status].toLowerCase()}` });
      setNote("");
      onChanged();
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo cambiar el estado") });
    }
  };

  const devices = issue ? deviceBreakdown(issue.userAgents) : [];

  return (
    <AdminDrawer
      open={Boolean(issue)}
      onClose={onClose}
      ariaLabel="Detalle del error"
      title={issue?.title ?? "Error"}
      subtitle={issue?.message ?? undefined}
    >
      {issue ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <ToneIcon icon={errorKindStyle(issue).icon} tone={errorKindStyle(issue).tone} />
            <ErrorStatusPill issue={issue} />
            {issue.apps.map((app) => (
              <AppChip key={app} app={app} />
            ))}
          </div>

          {/* Counts in Inter Tight, the rest as mono-labelled facts on surface-2. */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line">
            {[
              { label: "Veces", value: issue.count.toLocaleString("es-MX"), hint: null },
              {
                label: "Personas",
                value: issue.people.toLocaleString("es-MX"),
                hint: issue.anonymous ? `${issue.anonymous.toLocaleString("es-MX")} sin sesión` : null,
              },
            ].map((cell) => (
              <div key={cell.label} className="bg-dash-surface px-4 py-3">
                <p className={META_CLASS}>{cell.label}</p>
                <p className="mt-1 font-k-display text-[1.6rem] font-bold leading-none tracking-[-0.04em] tabular-nums text-dash-ink">
                  {cell.value}
                </p>
                {cell.hint ? <p className="mt-1 text-xs text-dash-muted">{cell.hint}</p> : null}
              </div>
            ))}
          </div>

          <FactList
            items={[
              { label: "Origen", value: errorOriginLabel(issue) },
              {
                label: "Operación",
                mono: Boolean(issue.operation),
                value: issue.operation
                  ? `${issue.operation}${issue.opType ? ` (${issue.opType === "mutation" ? "cambio" : "consulta"})` : ""}`
                  : "—",
              },
              { label: "Primera vez", value: formatDateShort(issue.firstSeen, true) },
              { label: "Última vez", value: formatDateShort(issue.lastSeen, true) },
              {
                label: "Pantalla (última)",
                value: issue.page ? `${pageLabel(issue.page) ?? issue.page}` : "—",
              },
              { label: "Código", value: issue.code ?? "—", mono: true },
              {
                label: "Apps",
                value: issue.apps.length
                  ? issue.apps.map((app) => ACTIVITY_APP_LABELS[app] ?? app).join(", ")
                  : "—",
              },
              ...(issue.resolvedAt
                ? [
                    {
                      label: issue.status === "ignored" ? "Ignorado" : "Resuelto",
                      value: `${formatDateShort(issue.resolvedAt, true)}${
                        issue.resolvedBy
                          ? ` · ${formatPersonName(issue.resolvedBy.name, issue.resolvedBy.lastName)}`
                          : ""
                      }`,
                    },
                  ]
                : []),
            ]}
          />

          {devices.length ? (
            <section>
              <h3 className={cn(META_CLASS, "mb-2")}>Sistemas y navegadores</h3>
              <ul className="flex flex-col divide-y divide-dash-line rounded-[14px] border border-dash-line text-sm">
                {devices.map(([label, count]) => {
                  // Relative to the most common system (the list is sorted, the first is the max).
                  const share = devices[0][1] > 0 ? count / devices[0][1] : 0;
                  return (
                    <li key={label} className="flex flex-col gap-1.5 px-3.5 py-2.5">
                      <div className="flex justify-between gap-3">
                        <span className="min-w-0 text-dash-soft">{label}</span>
                        <span className="font-k-display font-semibold tabular-nums text-dash-ink">
                          {count.toLocaleString("es-MX")}
                        </span>
                      </div>
                      {/* Flat bar (no gradient) in the neutral gray tint. */}
                      <div className="h-1.5 overflow-hidden rounded-full bg-dash-surface-2" aria-hidden>
                        <div className="h-full rounded-full bg-tint-gray-fg" style={{ width: `${Math.max(share * 100, 3)}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {issue.note ? (
            <section>
              <h3 className={cn(META_CLASS, "mb-1.5")}>Nota</h3>
              <p className="whitespace-pre-wrap rounded-[14px] bg-dash-surface-2 p-3.5 text-sm text-dash-soft">{issue.note}</p>
            </section>
          ) : null}

          <section className="flex flex-col gap-3 rounded-[16px] border border-dash-line p-4">
            <label htmlFor="error-issue-note" className={adminLabelClass}>
              Nota (opcional)
            </label>
            <textarea
              id="error-issue-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Qué se corrigió, o por qué no es un error real"
              className={adminTextareaClass}
              maxLength={2000}
            />
            <div className="flex flex-wrap gap-2">
              {issue.status !== "resolved" || issue.reopened ? (
                <AdminButton size="sm" variant="dark" disabled={loading} onClick={() => change("resolved")}>
                  Marcar resuelto
                </AdminButton>
              ) : null}
              {issue.status !== "ignored" ? (
                <AdminButton size="sm" variant="outline" disabled={loading} onClick={() => change("ignored")}>
                  Ignorar
                </AdminButton>
              ) : null}
              {issue.status !== "open" ? (
                <AdminButton size="sm" variant="ghost" disabled={loading} onClick={() => change("open")}>
                  Reabrir
                </AdminButton>
              ) : null}
            </div>
            <p className="text-xs text-dash-faint">
              Si un error resuelto vuelve a pasar, regresa a Abiertos como reabierto.
            </p>
          </section>

          <section>
            <h3 className={cn(META_CLASS, "mb-1")}>Últimas veces</h3>
            <Occurrences fingerprint={issue.fingerprint} />
          </section>
        </div>
      ) : null}
    </AdminDrawer>
  );
}

/** Facts of the error: mono label over the value, two columns from `sm`, on surface-2. */
function FactList({ items }: { items: Array<{ label: string; value: string; mono?: boolean }> }) {
  return (
    <dl className="grid grid-cols-1 gap-x-5 gap-y-3 rounded-[14px] bg-dash-surface-2 p-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className={META_CLASS}>{item.label}</dt>
          <dd className={cn("mt-1 break-words text-sm text-dash-ink", item.mono && "font-k-mono text-[0.8rem]")}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
