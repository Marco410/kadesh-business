"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { HBarList } from "kadesh/components/app-shell";
import { AiMagicIcon, Alert02Icon, Coins01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { TD_BASE_CLASS, TH_CLASS } from "../../../../analytics/analyticsStyles";
import { LABEL_CLASS } from "../../../clientsStyles";
import { TRACK_EVENT, trackActivity } from "kadesh/utils/activity";
import { formatDateShort } from "kadesh/utils/format-date";
import { ADMIN_PAGE_SIZE, AI_FEATURE_LABELS } from "../../../../constants";
import {
  AdminButton,
  AdminDrawer,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminPagination,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  AdminStatusBadge,
  formatCredits,
  formatPersonName,
  surfaceClass,
} from "../../../../ui";
import type { AdminCompanyInsights } from "../../../clients-queries";
import {
  ADMIN_AI_CALL_CONVERSATION_QUERY,
  ADMIN_AI_CALL_LOGS_QUERY,
  type AdminAiCallConversationResponse,
  type AdminAiCallLogsResponse,
} from "../../../usage-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

const BILLING_LABELS: Record<string, string> = {
  managed: "Créditos Kadesh",
  byok: "Su propia llave",
};

/**
 * Prompt y respuesta de una llamada. Se piden solo al abrirla: pueden traer datos del
 * negocio del cliente. Cada apertura queda registrada (`admin.viewed_ai_prompt`).
 */
function ConversationDrawer({
  callId,
  companyId,
  onClose,
}: {
  callId: string | null;
  companyId: string;
  onClose: () => void;
}) {
  const { data, loading, error } = useQuery<AdminAiCallConversationResponse>(
    ADMIN_AI_CALL_CONVERSATION_QUERY,
    { variables: { id: callId ?? "" }, skip: !callId, fetchPolicy: "network-only" },
  );

  useEffect(() => {
    if (!callId) return;
    trackActivity(TRACK_EVENT.ADMIN_VIEWED_AI_PROMPT, {
      companyId,
      entityType: "TechAiCallLog",
      entityId: callId,
    });
  }, [callId, companyId]);

  const call = data?.techAiCallLog;
  const blocks = [
    { label: "Instrucción de la función", value: call?.featurePrompt },
    { label: "Sistema", value: call?.systemPrompt },
    { label: "Mensaje enviado", value: call?.userPrompt },
    { label: "Respuesta", value: call?.response },
  ];
  return (
    <AdminDrawer
      open={Boolean(callId)}
      onClose={onClose}
      ariaLabel="Conversación con la IA"
      title="Conversación con la IA"
      subtitle="Lo que se envió al modelo y lo que respondió."
    >
      {error ? (
        <AdminErrorState message="No se pudo cargar la conversación." />
      ) : loading && !call ? (
        <AdminLoadingRows rows={4} />
      ) : (
        <div className="flex flex-col gap-4">
          {blocks.map((block) => (
            <section key={block.label}>
              <h4 className={LABEL_CLASS}>
                {block.label}
              </h4>
              <pre className="mt-1.5 max-h-80 overflow-auto whitespace-pre-wrap rounded-[14px] border border-dash-line bg-dash-surface-2 p-3 font-sans text-sm text-dash-ink">
                {block.value?.trim() || "—"}
              </pre>
            </section>
          ))}
        </div>
      )}
    </AdminDrawer>
  );
}

export default function AiView({
  companyId,
  insights,
}: {
  companyId: string;
  insights: AdminCompanyInsights | null;
}) {
  const [page, setPage] = useState(1);
  const [openCallId, setOpenCallId] = useState<string | null>(null);
  const variables = useMemo(
    () => ({
      where: { company: { id: { equals: companyId } } },
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    [companyId, page],
  );
  const { data, loading, error } = useQuery<AdminAiCallLogsResponse>(ADMIN_AI_CALL_LOGS_QUERY, {
    variables,
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.techAiCallLogs ?? [];
  const total = data?.techAiCallLogsCount ?? 0;
  const byFeature = (insights?.ai.byFeature ?? []).map((f) => ({
    key: f.feature,
    label: `${AI_FEATURE_LABELS[f.feature] ?? f.feature} · ${formatCredits(f.credits)} créditos`,
    count: f.calls,
    barClass: "bg-tint-violet-fg",
  }));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <AdminStatStrip columns="grid-cols-1 min-[420px]:grid-cols-3 lg:grid-cols-1" className="self-start" ariaLabel="Uso de la IA">
          <AdminStatTile
            bare
            icon={AiMagicIcon}
            iconTone="violet"
            label={`Llamadas en ${insights?.days ?? 30} días`}
            value={formatCredits(insights?.ai.calls ?? 0)}
          />
          <AdminStatTile
            bare
            icon={Coins01Icon}
            iconTone="orange"
            label="Créditos"
            value={formatCredits(insights?.ai.credits ?? 0)}
          />
          <AdminStatTile
            bare
            icon={Alert02Icon}
            iconTone="red"
            label="Con error"
            value={formatCredits(insights?.ai.failed ?? 0)}
            tone={insights?.ai.failed ? "warning" : "default"}
          />
        </AdminStatStrip>
        <AdminSectionCard
          title="Por función"
          description="Llamadas a la IA por función."
          icon={AiMagicIcon}
          tone="violet"
        >
          <HBarList items={byFeature} emptyLabel="Todavía no usan la IA." flat />
        </AdminSectionCard>
      </div>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={5} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin llamadas a la IA"
          description="Cada brief, resumen diario o análisis de mercado queda registrado aquí."
        />
      ) : (
        <>
          <div className={cn(surfaceClass, "relative overflow-x-auto")}>
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Fecha</th>
                  <th className={TH_CLASS}>Función</th>
                  <th className={TH_CLASS}>Persona</th>
                  <th className={TH_CLASS}>Modelo</th>
                  <th className={cn(TH_CLASS, "text-right")}>Tokens</th>
                  <th className={cn(TH_CLASS, "text-right")}>Créditos</th>
                  <th className={TH_CLASS}>Estado</th>
                  <th className={TH_CLASS}>
                    <span className="sr-only">Conversación</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const td = `${TD_BASE_CLASS} px-3 py-3 align-middle`;
                  return (
                    <tr key={row.id} className="[&:last-child>td]:border-b-0">
                      <td className={cn(td, "whitespace-nowrap text-[13px] text-dash-muted")}>
                        {formatDateShort(row.createdAt, true)}
                      </td>
                      <td className={cn(td, "font-medium text-dash-ink")}>
                        {AI_FEATURE_LABELS[row.feature ?? ""] ?? row.feature ?? "—"}
                      </td>
                      <td className={cn(td, "text-dash-muted")}>
                        {row.user ? formatPersonName(row.user.name, row.user.lastName) : "—"}
                      </td>
                      <td className={cn(td, "font-k-mono text-[0.72rem] text-dash-muted")}>
                        {row.model ?? "—"}
                        {row.billingMode ? (
                          <span className="block font-sans text-xs text-dash-faint">
                            {BILLING_LABELS[row.billingMode] ?? row.billingMode}
                          </span>
                        ) : null}
                      </td>
                      <td className={cn(td, "text-right text-xs tabular-nums text-dash-muted")}>
                        {formatCredits((row.inputTokens ?? 0) + (row.outputTokens ?? 0))}
                      </td>
                      <td className={cn(td, "text-right font-k-display font-semibold tabular-nums text-dash-ink")}>
                        {formatCredits(row.creditsCharged ?? 0)}
                      </td>
                      <td className={td}>
                        <AdminStatusBadge label={row.success ? "OK" : "Falló"} tone={row.success ? "ok" : "danger"} />
                        {!row.success && row.errorMessage ? (
                          <span className="mt-1 block max-w-[200px] truncate text-xs text-tint-red-fg">
                            {row.errorMessage}
                          </span>
                        ) : null}
                      </td>
                      <td className={cn(td, "text-right")}>
                        <AdminButton variant="outline" size="sm" onClick={() => setOpenCallId(row.id)}>
                          Ver conversación
                        </AdminButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalCount={total}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={setPage}
          />
        </>
      )}
      <ConversationDrawer
        callId={openCallId}
        companyId={companyId}
        onClose={() => setOpenCallId(null)}
      />
    </div>
  );
}
