"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import {
  KADESH_URIM_AI_NAME,
  ONBOARDING_CONTEXT_FIELDS,
  formatAiDateInline,
  type OnboardingContextKey,
} from "./constants";
import { useCompanyAiLive } from "./useCompanyAiLive";
import { useRefreshCompanyAiBrief } from "./useRefreshCompanyAiBrief";
import { useCompanyKnowledge } from "./useCompanyKnowledge";
import type { PillarCoverage } from "./companyKnowledge";
import { ExpandableCopy } from "./ExpandableCopy";
import {
  AiCardHeader,
  AiMeter,
  AiSegmentMeter,
  PILLAR_STATE_META,
  PillarStateIcon,
} from "./AiVisuals";
import {
  AI_TONE,
  CARD_CLASS,
  FOCUS_RING_CLASS,
  INSET_CLASS,
  QUIET_LINK_CLASS,
  toneChipClass,
} from "./aiStyles";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";

type AiCompanyKnowledgeCardProps = {
  companyId: string;
  onOpenCompanyInfo: (step?: OnboardingContextKey) => void;
};

const FIELD_BY_KEY = Object.fromEntries(
  ONBOARDING_CONTEXT_FIELDS.map((field) => [field.key, field]),
) as Record<
  OnboardingContextKey,
  (typeof ONBOARDING_CONTEXT_FIELDS)[number]
>;

/**
 * Lo que Kadesh AI ya sabe de la empresa (Qué / Quién / Cuánto / Cómo):
 * estado de cada pregunta, resumen y, plegado, lo que aún falta.
 */
export function AiCompanyKnowledgeCard({
  companyId,
  onOpenCompanyInfo,
}: AiCompanyKnowledgeCardProps) {
  const { isAiLive, loading: liveLoading } = useCompanyAiLive(companyId);
  const { refresh, loading: generating } = useRefreshCompanyAiBrief(companyId);
  const knowledge = useCompanyKnowledge(companyId);
  const { insight, isStale, hasProfile, briefLoading, loading } = knowledge;
  const autoRequested = useRef(false);

  // Pide el brief la primera vez, o si el perfil cambió desde el último.
  // Una sola vez por montaje: si falla, no reintenta en bucle.
  useEffect(() => {
    if (autoRequested.current) return;
    if (liveLoading || !isAiLive || !hasProfile) return;
    if (loading || briefLoading) return;
    if (insight && !isStale) return;
    autoRequested.current = true;
    void refresh({ force: Boolean(insight) });
  }, [
    briefLoading,
    hasProfile,
    insight,
    isAiLive,
    isStale,
    liveLoading,
    loading,
    refresh,
  ]);

  const updatedLabel =
    insight?.generatedAt && !isStale
      ? `Actualizado ${formatAiDateInline(insight.generatedAt)}`
      : "Según tu perfil";

  return (
    <section
      className={cn(
        CARD_CLASS,
        "lg:sticky lg:top-4 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto",
      )}
    >
      <div className="sticky top-0 z-10 rounded-t-[20px] border-b border-dash-line bg-dash-surface px-4 py-4 sm:px-5">
        <AiCardHeader
          icon={SparklesIcon}
          title={`Lo que ${KADESH_URIM_AI_NAME} sabe`}
          meta={updatedLabel}
          action={
            <button
              type="button"
              onClick={() => onOpenCompanyInfo()}
              className={cn(QUIET_LINK_CLASS, "shrink-0 text-xs")}
            >
              Editar
              <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
            </button>
          }
        />
        {!loading ? (
          <div className="mt-3">
            <p className="text-sm text-dash-muted">
              <span className="font-semibold text-dash-ink">
                {knowledge.answered} de {ONBOARDING_CONTEXT_FIELDS.length}
              </span>{" "}
              preguntas respondidas · conoce tu negocio al{" "}
              <span className="font-k-display font-bold tabular-nums text-dash-ink">
                {knowledge.percent}%
              </span>
            </p>
            <AiMeter
              value={knowledge.percent}
              label="Qué tanto conoce tu negocio"
              className="mt-2"
            />
          </div>
        ) : null}
        {generating ? (
          <p
            role="status"
            className={cn(
              "mt-3 flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold",
              TONE_TILE_CLASS[AI_TONE],
            )}
          >
            <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
            {KADESH_URIM_AI_NAME} está leyendo tu perfil…
          </p>
        ) : null}
      </div>

      {loading ? (
        <div className="space-y-3 p-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="dash-shimmer h-14 rounded-xl" />
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-dash-line">
          {knowledge.coverage.map((pillar) => (
            <li key={pillar.key}>
              <PillarRow
                pillar={pillar}
                onAnswer={() => onOpenCompanyInfo(pillar.key)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PillarRow({
  pillar,
  onAnswer,
}: {
  pillar: PillarCoverage;
  onAnswer: () => void;
}) {
  const [showGaps, setShowGaps] = useState(false);
  const field = FIELD_BY_KEY[pillar.key];
  const stateMeta = PILLAR_STATE_META[pillar.state];

  return (
    <div className="flex items-start gap-3 px-4 py-4 sm:px-5">
      <PillarStateIcon state={pillar.state} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-semibold text-dash-ink">
            {field.shortLabel}
            <span className="font-normal text-dash-muted">
              {" "}
              · {field.label}
            </span>
          </p>
          <AiSegmentMeter covered={pillar.covered} />
        </div>
        <span className={cn(toneChipClass(stateMeta.tone), "mt-1.5")}>
          {stateMeta.label}
        </span>

        {pillar.state === "empty" ? (
          <div className="mt-2">
            <p className="text-sm text-dash-muted">{field.question}</p>
            <button
              type="button"
              onClick={onAnswer}
              className={cn(QUIET_LINK_CLASS, "mt-1")}
            >
              Responder
              <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
            </button>
          </div>
        ) : (
          <div className="mt-2">
            <ExpandableCopy text={pillar.summary} />
          </div>
        )}

        {pillar.gaps.length > 0 ? (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={() => setShowGaps((current) => !current)}
              aria-expanded={showGaps}
              className={cn(
                "inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-dash-muted hover:text-dash-ink",
                FOCUS_RING_CLASS,
              )}
            >
              Para afinar ({pillar.gaps.length})
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={12}
                className={cn(
                  "transition-transform motion-reduce:transition-none",
                  showGaps && "rotate-180",
                )}
              />
            </button>
            {showGaps ? (
              <div className={cn(INSET_CLASS, "mt-2 p-3")}>
                <ul className="space-y-1.5">
                  {pillar.gaps.map((gap) => (
                    <li
                      key={gap}
                      className="flex gap-2 text-xs leading-snug text-dash-muted"
                    >
                      <span
                        aria-hidden
                        className="mt-1.5 size-1 shrink-0 rounded-full bg-tint-violet-fg"
                      />
                      {gap}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={onAnswer}
                  className={cn(QUIET_LINK_CLASS, "mt-2 text-xs")}
                >
                  Agregarlo
                  <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
