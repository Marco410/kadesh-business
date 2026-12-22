"use client";

import { useMemo } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Idea01Icon,
  RefreshIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { formatDate } from "kadesh/utils/format-date";
import { useRemainingCredits } from "kadesh/components/panel/hooks";
import {
  AI_BILLING_MODE,
  KADESH_URIM_AI_NAME,
  TYPICAL_DIGEST_CREDITS,
} from "./constants";
import type { AiActionKind } from "./actionKinds";
import { useCompanyAiLive } from "./useCompanyAiLive";
import type { AiActionLink } from "./useAiActionLinks";
import { buildProfileRecommendations } from "./profileRecommendations";
import { AiTipGrid } from "./AiActionList";
import { AiCard, AiCardHeader, AiThinking } from "./AiVisuals";
import {
  GHOST_BUTTON_CLASS,
  INSET_CLASS,
  SMALL_GHOST_BUTTON_CLASS,
} from "./aiStyles";
import { cn } from "kadesh/utils/cn";
import {
  AI_PLAYBOOK_QUERY,
  COMPANY_AI_SETTINGS_QUERY,
  GENERATE_AI_PLAYBOOK_MUTATION,
  type AiPlaybookQueryResponse,
  type CompanyAiSettingsResponse,
  type CompanyAiSettingsVariables,
  type DailyDigestQueryVariables,
  type GenerateAiPlaybookResponse,
  type GenerateAiPlaybookVariables,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";

type AiRecommendationsCardProps = {
  companyId: string;
  linkFor?: (kind: AiActionKind) => AiActionLink | null;
  onOpenCompanyInfo?: () => void;
};

const PLAYBOOK_STEPS = [
  "Leyendo tu perfil",
  "Revisando tu industria y tus nichos",
  "Escribiendo recomendaciones para tu negocio",
] as const;

/**
 * Recomendaciones de industria/perfil: heurísticas inmediatas + playbook de IA cacheado.
 */
export function AiRecommendationsCard({
  companyId,
  linkFor,
  onOpenCompanyInfo,
}: AiRecommendationsCardProps) {
  const { isAiLive, billingMode } = useCompanyAiLive(companyId);
  const { remainingQuota, refetch: refetchCredits } =
    useRemainingCredits(companyId);
  const isManaged = billingMode === AI_BILLING_MODE.MANAGED;

  const settingsQuery = useQuery<
    CompanyAiSettingsResponse,
    CompanyAiSettingsVariables
  >(COMPANY_AI_SETTINGS_QUERY, {
    variables: { id: companyId },
    skip: !companyId,
  });

  const playbookQuery = useQuery<
    AiPlaybookQueryResponse,
    DailyDigestQueryVariables
  >(AI_PLAYBOOK_QUERY, {
    variables: { companyId },
    skip: !companyId || !isAiLive,
    fetchPolicy: "cache-and-network",
    errorPolicy: "all",
  });

  const [generatePlaybook, { loading: generating }] = useMutation<
    GenerateAiPlaybookResponse,
    GenerateAiPlaybookVariables
  >(GENERATE_AI_PLAYBOOK_MUTATION, {
    update(cache, { data }) {
      const payload = data?.generateAiPlaybook;
      if (!payload?.success || !payload.insight) return;
      cache.writeQuery<AiPlaybookQueryResponse, DailyDigestQueryVariables>({
        query: AI_PLAYBOOK_QUERY,
        variables: { companyId },
        data: { aiPlaybook: payload },
      });
    },
  });

  const company = settingsQuery.data?.saasCompany ?? null;
  const heuristicRecs = useMemo(
    () => buildProfileRecommendations(company),
    [company],
  );
  const insight = playbookQuery.data?.aiPlaybook?.insight ?? null;
  const aiActions = insight?.actions ?? [];
  const fromAi = aiActions.length > 0;
  const items = fromAi ? aiActions : heuristicRecs;

  const creditHint = isManaged
    ? remainingQuota != null
      ? `Suele costar unos ${TYPICAL_DIGEST_CREDITS} créditos. Te quedan ${remainingQuota}.`
      : `Suele costar unos ${TYPICAL_DIGEST_CREDITS} créditos.`
    : "Con tu API key no se descuentan créditos de Kadesh.";

  async function runGenerate(force: boolean) {
    try {
      const response = await generatePlaybook({
        variables: { companyId, force },
      });
      const payload = response.data?.generateAiPlaybook;
      if (!payload?.success || !payload.insight) {
        sileo.error({
          title: payload?.message || "No se pudieron generar recomendaciones",
        });
        return;
      }
      void refetchCredits();
      if (payload.cached) {
        sileo.success({ title: payload.message });
        return;
      }
      const charged = payload.creditsCharged ?? 0;
      sileo.success({
        title: payload.message,
        ...(charged > 0
          ? {
              description: `${charged} crédito${charged === 1 ? "" : "s"} debitados.`,
            }
          : {}),
      });
    } catch (err) {
      sileo.error({
        title:
          friendlyErrorText(err, "No se pudieron generar recomendaciones"),
      });
    }
  }

  const subtitle = fromAi
    ? `Escritas por ${KADESH_URIM_AI_NAME}${insight?.generatedAt ? ` · ${formatDate(insight.generatedAt)}` : ""}`
    : "Sugerencias según tu perfil";

  return (
    <AiCard>
      <AiCardHeader
        icon={Idea01Icon}
        title="Recomendaciones para vender más"
        meta={subtitle}
        action={
          isAiLive && fromAi ? (
            <button
              type="button"
              onClick={() => void runGenerate(true)}
              disabled={generating}
              title={isManaged ? creditHint : undefined}
              aria-label={generating ? "Regenerando…" : "Regenerar"}
              className={SMALL_GHOST_BUTTON_CLASS}
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                size={14}
                className={
                  generating ? "animate-spin motion-reduce:animate-none" : undefined
                }
              />
              <span className="hidden sm:inline">
                {generating ? "Regenerando…" : "Regenerar"}
              </span>
            </button>
          ) : null
        }
      />

      <div className="mt-4">
        {settingsQuery.loading && !company ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="dash-shimmer h-32 rounded-2xl" />
            <div className="dash-shimmer h-32 rounded-2xl" />
          </div>
        ) : generating ? (
          <AiThinking
            title={`${KADESH_URIM_AI_NAME} está preparando tus recomendaciones`}
            steps={PLAYBOOK_STEPS}
          />
        ) : items.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-dash-line-strong p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-dash-muted">
              Responde las preguntas de tu negocio y aquí verás consejos para
              prospectar y cerrar en tu industria.
            </p>
            {onOpenCompanyInfo ? (
              <button
                type="button"
                onClick={onOpenCompanyInfo}
                className={GHOST_BUTTON_CLASS}
              >
                Responder preguntas
                <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </button>
            ) : null}
          </div>
        ) : (
          <AiTipGrid items={items} linkFor={linkFor} />
        )}
      </div>

      {isAiLive && !fromAi && !generating && items.length > 0 ? (
        <div className={cn(INSET_CLASS, "mt-4 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between")}>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-dash-ink">
              Pide recomendaciones escritas para tu negocio
            </p>
            <p className="mt-0.5 font-k-mono text-[0.7rem] text-dash-muted">
              {creditHint}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runGenerate(false)}
            className={GHOST_BUTTON_CLASS}
          >
            <span className="ai-urim-icon">
              <HugeiconsIcon icon={SparklesIcon} size={16} />
            </span>
            Pedir a {KADESH_URIM_AI_NAME}
          </button>
        </div>
      ) : !isAiLive && items.length > 0 ? (
        <p className="mt-3 text-xs text-dash-muted">
          Con {KADESH_URIM_AI_NAME} activa, estas recomendaciones se escriben
          para tu negocio en particular.
        </p>
      ) : null}
    </AiCard>
  );
}
