"use client";

import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Radar01Icon,
  SparklesIcon,
  UserEdit01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import {
  KADESH_URIM_AI_NAME,
  ONBOARDING_CONTEXT_FIELDS,
  type OnboardingContextKey,
} from "./constants";
import { useCompanyKnowledge } from "./useCompanyKnowledge";
import { useAiPipelineSignals } from "./useAiPipelineSignals";
import { useDailyDigest } from "./useDailyDigest";
import { ToneIcon } from "kadesh/components/app-shell";
import { AiCard, AiCardHeader, AiMeter } from "./AiVisuals";
import {
  AI_PILL_CLASS,
  AI_TONE,
  INSET_CLASS,
  META_CLASS,
  QUIET_LINK_CLASS,
  toneChipClass,
} from "./aiStyles";

type AiOverviewCardProps = {
  companyId: string;
  canManageAi: boolean;
  isCompanyWide: boolean;
  onOpenSettings: () => void;
  onOpenCompanyInfo: (step?: OnboardingContextKey) => void;
};

type AiStatus = "loading" | "live" | "untested" | "off";

/**
 * Qué hace Kadesh AI y en qué va cada parte: conoce el negocio → revisa el
 * pipeline → dice qué hacer hoy. Cada paso con su dato real.
 */
export function AiOverviewCard({
  companyId,
  canManageAi,
  isCompanyWide,
  onOpenSettings,
  onOpenCompanyInfo,
}: AiOverviewCardProps) {
  const knowledge = useCompanyKnowledge(companyId);
  const pipeline = useAiPipelineSignals(companyId, isCompanyWide);
  const digest = useDailyDigest({ companyId });

  const status: AiStatus =
    digest.liveLoading && !digest.configured
      ? "loading"
      : digest.isAiLive
        ? "live"
        : digest.configured
          ? "untested"
          : "off";

  const totalQuestions = ONBOARDING_CONTEXT_FIELDS.length;
  const profileDone = knowledge.percent >= 100;

  let cta: ReactNode = null;
  if (status === "off" || status === "untested") {
    cta = canManageAi ? (
      // The one Kadesh AI gradient action of this screen while the AI is not live.
      <button
        type="button"
        onClick={onOpenSettings}
        className={cn(AI_PILL_CLASS, "w-full sm:w-auto")}
      >
        {status === "off"
          ? `Activar ${KADESH_URIM_AI_NAME}`
          : "Probar conexión"}
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
      </button>
    ) : (
      <p className="text-sm text-dash-muted">
        Pide al administrador de la empresa que la active.
      </p>
    );
  }

  return (
    <AiCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <AiCardHeader
            icon={SparklesIcon}
            title={`Así te ayuda ${KADESH_URIM_AI_NAME}`}
          />
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-dash-muted">
            Aprende de tu negocio, revisa tu pipeline cada día y te dice qué
            hacer primero para cerrar más ventas.
          </p>
        </div>
        {cta}
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FlowStep
          index={1}
          icon={UserEdit01Icon}
          title="Conoce tu negocio"
          description="Qué vendes, a quién, a qué precio y cómo cierras."
        >
          {knowledge.loading ? (
            <span className="dash-shimmer block h-2 w-full rounded-full" />
          ) : (
            <>
              <AiMeter
                value={knowledge.percent}
                label="Qué tanto conoce tu negocio"
              />
              <p className="mt-2 text-xs text-dash-muted">
                <span className="font-k-display text-sm font-bold tabular-nums text-dash-ink">
                  {knowledge.percent}%
                </span>{" "}
                · {knowledge.answered} de {totalQuestions} respuestas
              </p>
              {!profileDone ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenCompanyInfo(knowledge.firstIncompleteKey ?? undefined)
                  }
                  className={cn(QUIET_LINK_CLASS, "mt-2 text-xs")}
                >
                  Completar perfil
                  <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
                </button>
              ) : null}
            </>
          )}
        </FlowStep>

        <FlowStep
          index={2}
          icon={Radar01Icon}
          title="Revisa tu pipeline"
          description="Seguimientos, cotizaciones, primeros contactos y leads fríos."
        >
          {pipeline.loading ? (
            <span className="dash-shimmer block h-7 w-16 rounded-md" />
          ) : pipeline.error ? null : (
            <p className="text-xs text-dash-muted">
              <span className="font-k-display text-[1.45rem] font-bold leading-none tracking-[-0.03em] tabular-nums text-dash-ink">
                {pipeline.total.toLocaleString("es-MX")}
              </span>{" "}
              pendientes hoy
            </p>
          )}
        </FlowStep>

        <FlowStep
          index={3}
          icon={SparklesIcon}
          title="Te dice qué hacer"
          description="3 pasos para hoy y consejos para tu industria."
        >
          {status === "live" ? (
            digest.insight ? (
              <span className={toneChipClass("green")}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} />
                Pasos de hoy listos
              </span>
            ) : (
              <span className={toneChipClass("gray")}>
                Pasos de hoy por generar
              </span>
            )
          ) : status === "loading" ? null : (
            <p className="text-xs font-medium text-dash-faint">
              Se desbloquea al activarla
            </p>
          )}
        </FlowStep>
      </ol>
    </AiCard>
  );
}

function FlowStep({
  index,
  icon,
  title,
  description,
  children,
}: {
  index: number;
  icon: typeof SparklesIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <li className={cn(INSET_CLASS, "flex h-full flex-col p-3.5")}>
      <div className="flex items-center gap-2">
        <ToneIcon icon={icon} tone={AI_TONE} size="card" />
        <span className={META_CLASS}>Paso {index}</span>
      </div>
      <p className="mt-2.5 font-k-display text-[0.98rem] font-semibold tracking-[-0.01em] text-dash-ink">
        {title}
      </p>
      <p className="mt-0.5 text-xs leading-snug text-dash-muted">
        {description}
      </p>
      <div className="mt-auto pt-3">{children}</div>
    </li>
  );
}
