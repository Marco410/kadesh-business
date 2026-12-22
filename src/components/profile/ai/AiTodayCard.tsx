"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  LockIcon,
  RefreshIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { KADESH_URIM_AI_NAME, formatAiDateInline } from "./constants";
import {
  AI_ACTION_KINDS,
  AI_SIGNAL_KIND,
  type AiActionKind,
} from "./actionKinds";
import type { AiActionLink } from "./useAiActionLinks";
import { useDailyDigest } from "./useDailyDigest";
import {
  useAiPipelineSignals,
  type AiPipelineSignal,
} from "./useAiPipelineSignals";
import { AiStepTimeline } from "./AiActionList";
import { AiCard, AiCardHeader, AiThinking } from "./AiVisuals";
import { ToneIcon } from "kadesh/components/app-shell";
import { TONE_TEXT_CLASS } from "kadesh/components/app-shell/tones";
import {
  AI_KIND_TONE,
  AI_PILL_CLASS,
  AI_TONE,
  FOCUS_RING_CLASS,
  GHOST_BUTTON_CLASS,
  INSET_CLASS,
  SMALL_GHOST_BUTTON_CLASS,
  noticeClass,
  signalPriorityTone,
  toneMonoChipClass,
} from "./aiStyles";

type AiTodayCardProps = {
  companyId: string;
  canManageAi: boolean;
  isCompanyWide: boolean;
  remainingQuota?: number | null;
  onGenerated?: () => void;
  onConfigure?: () => void;
  linkFor?: (kind: AiActionKind) => AiActionLink | null;
};

const DIGEST_STEPS = [
  "Revisando seguimientos vencidos",
  "Revisando cotizaciones sin respuesta",
  "Buscando clientes sin primer contacto",
  "Detectando leads fríos",
  "Eligiendo tus 3 pasos de hoy",
] as const;

const countFormat = new Intl.NumberFormat("es-MX", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * Resumen del día en la tab de Kadesh AI: qué revisa del pipeline (conteos
 * reales del CRM) y los 3 pasos que propone para hoy.
 */
export function AiTodayCard({
  companyId,
  canManageAi,
  isCompanyWide,
  remainingQuota,
  onGenerated,
  onConfigure,
  linkFor,
}: AiTodayCardProps) {
  const digest = useDailyDigest({ companyId, remainingQuota, onGenerated });
  const pipeline = useAiPipelineSignals(companyId, isCompanyWide);
  const title = isCompanyWide ? "Resumen del día" : "Tu resumen del día";

  return (
    <AiCard>
      <AiCardHeader
        icon={SparklesIcon}
        title={title}
        meta={
          digest.insight?.generatedAt
            ? `Generado ${formatAiDateInline(digest.insight.generatedAt)}`
            : isCompanyWide
              ? "Pipeline de la empresa"
              : "Tus clientes asignados"
        }
        action={
          digest.isAiLive && digest.insight ? (
            <button
              type="button"
              onClick={() => void digest.generate(true)}
              disabled={digest.generating}
              title={digest.isManaged ? digest.creditHint : undefined}
              aria-label={digest.generating ? "Regenerando…" : "Regenerar"}
              className={SMALL_GHOST_BUTTON_CLASS}
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                size={14}
                className={
                  digest.generating
                    ? "animate-spin motion-reduce:animate-none"
                    : undefined
                }
              />
              <span className="hidden sm:inline">
                {digest.generating ? "Regenerando…" : "Regenerar"}
              </span>
            </button>
          ) : null
        }
      />

      {pipeline.error ? null : (
        <div className="mt-5">
          <p className={SUBHEAD_CLASS}>
            Lo que revisa en tu pipeline
            {!pipeline.loading ? (
              <span className="font-normal text-dash-muted">
                {" "}
                · {pipeline.total.toLocaleString("es-MX")} pendientes
              </span>
            ) : null}
          </p>
          <SignalTiles
            signals={pipeline.signals}
            loading={pipeline.loading}
            linkFor={linkFor}
          />
        </div>
      )}

      <div className="mt-6">
        <p className={cn(SUBHEAD_CLASS, "mb-3")}>Tus 3 pasos para hoy</p>
        {digest.liveLoading && !digest.configured ? (
          <StepsSkeleton />
        ) : !digest.isAiLive ? (
          <LockedSteps
            configured={digest.configured}
            canManageAi={canManageAi}
            onConfigure={onConfigure}
          />
        ) : digest.generating ? (
          <AiThinking
            title={`${KADESH_URIM_AI_NAME} está revisando tu pipeline`}
            steps={DIGEST_STEPS}
          />
        ) : digest.error ? (
          <p className={noticeClass("red")}>
            No se pudo cargar el resumen del día. Inténtalo de nuevo en un
            momento.
          </p>
        ) : digest.loading ? (
          <StepsSkeleton />
        ) : digest.actions.length > 0 ? (
          <AiStepTimeline items={digest.actions} linkFor={linkFor} />
        ) : (
          <div className={cn(INSET_CLASS, "p-4")}>
            <p className="font-k-display text-[0.98rem] font-semibold tracking-[-0.01em] text-dash-ink">
              {KADESH_URIM_AI_NAME} todavía no arma tus pasos de hoy.
            </p>
            <p className="mt-1 text-sm text-dash-muted">
              Revisa los pendientes de arriba y te dice a quién contactar, qué
              cotización empujar y qué seguimiento no puede esperar.
            </p>
            <p className="mt-2 font-k-mono text-[0.7rem] text-dash-muted">
              {digest.creditHint}
            </p>
            <button
              type="button"
              onClick={() => void digest.generate(false)}
              className={cn(AI_PILL_CLASS, "mt-4 w-full sm:w-auto")}
            >
              <HugeiconsIcon icon={SparklesIcon} size={16} />
              Generar mis 3 pasos de hoy
            </button>
          </div>
        )}
      </div>
    </AiCard>
  );
}

const SUBHEAD_CLASS =
  "font-k-display text-[0.98rem] font-semibold tracking-[-0.01em] text-dash-ink";

/**
 * Un número por señal, en el orden en que el resumen las prioriza. La primera
 * con pendientes se resalta: es por donde empieza Kadesh AI.
 */
function SignalTiles({
  signals,
  loading,
  linkFor,
}: {
  signals: AiPipelineSignal[];
  loading: boolean;
  linkFor?: (kind: AiActionKind) => AiActionLink | null;
}) {
  if (loading) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="dash-shimmer h-[8.5rem] rounded-2xl" />
        ))}
      </div>
    );
  }

  const focusKey = signals.find((signal) => signal.count > 0)?.key ?? null;

  return (
    <>
      <ul className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {signals.map((signal) => {
          const kind = AI_SIGNAL_KIND[signal.key];
          const meta = AI_ACTION_KINDS[kind];
          const tone = AI_KIND_TONE[kind];
          const link = signal.count > 0 ? (linkFor?.(kind) ?? null) : null;
          const focus = signal.key === focusKey;
          const tileClass = cn(
            "flex h-full min-w-0 flex-col rounded-2xl border p-3 text-left transition-colors",
            focus
              ? "border-dash-ink bg-dash-surface"
              : "border-dash-line bg-dash-surface-2",
            link?.href && "hover:border-dash-ink",
            link?.href && FOCUS_RING_CLASS,
          );
          const body = (
            <>
              <span className="flex items-center justify-between gap-2">
                <ToneIcon icon={meta.icon} tone={tone} size="card" />
                {focus ? (
                  <span className={toneMonoChipClass(AI_TONE)}>Empieza aquí</span>
                ) : (
                  <span
                    className={toneMonoChipClass(
                      signalPriorityTone(signal.priority),
                    )}
                  >
                    Prioridad {signal.priority}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "mt-3 font-k-display text-[1.65rem] font-bold leading-none tracking-[-0.04em] tabular-nums",
                  signal.count > 0 ? TONE_TEXT_CLASS[tone] : "text-dash-faint",
                )}
              >
                {countFormat.format(signal.count)}
              </span>
              <span className="mt-1.5 text-sm font-semibold leading-tight text-dash-ink">
                {signal.label}
              </span>
              <span className="mt-0.5 text-xs leading-snug text-dash-muted">
                {signal.hint}
              </span>
            </>
          );

          return (
            <li key={signal.key} className="min-w-0">
              {link?.href ? (
                <Link
                  href={link.href}
                  className={tileClass}
                  aria-label={`${signal.count} ${signal.label}. ${link.label}`}
                >
                  {body}
                </Link>
              ) : (
                <div className={tileClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {focusKey === null ? (
        <p className="mt-2 text-xs text-dash-muted">
          Tu pipeline está al día. {KADESH_URIM_AI_NAME} te propondrá
          prospectar con tu oferta.
        </p>
      ) : null}
    </>
  );
}

function StepsSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex gap-3">
          <span className="dash-shimmer size-8 shrink-0 rounded-[10px]" />
          <span className="dash-shimmer h-20 flex-1 rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

/** Vista previa bloqueada: deja ver la forma de los 3 pasos y qué falta para tenerlos. */
function LockedSteps({
  configured,
  canManageAi,
  onConfigure,
}: {
  configured: boolean;
  canManageAi: boolean;
  onConfigure?: () => void;
}) {
  return (
    <div className="relative">
      <div aria-hidden className="divide-y divide-dash-line border-t border-dash-line opacity-60 blur-[1.5px]">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex gap-3 py-4">
            <span className="size-8 shrink-0 rounded-[10px] bg-dash-surface-2" />
            <span className="flex-1 space-y-2">
              <span className="block h-2.5 w-24 rounded-full bg-dash-surface-3" />
              <span className="block h-3 w-3/4 rounded-full bg-dash-surface-3" />
              <span className="block h-3 w-1/2 rounded-full bg-dash-surface-2" />
            </span>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center p-3">
        <div className="max-w-sm rounded-[20px] border border-dash-line bg-dash-surface p-4 text-center shadow-dash">
          <ToneIcon icon={LockIcon} tone={AI_TONE} size="stat" className="mx-auto" />
          <p className="mt-2 font-k-display text-[0.98rem] font-semibold tracking-[-0.01em] text-dash-ink">
            {configured
              ? "Prueba la conexión para ver tus pasos"
              : `Activa ${KADESH_URIM_AI_NAME} para ver tus pasos`}
          </p>
          <p className="mt-1 text-sm text-dash-muted">
            Cada día te dice a quién contactar, qué cotización empujar y qué
            seguimiento no puede esperar.
          </p>
          {canManageAi && onConfigure ? (
            <button
              type="button"
              onClick={onConfigure}
              className={cn(GHOST_BUTTON_CLASS, "mt-3")}
            >
              {configured ? "Probar conexión" : `Activar ${KADESH_URIM_AI_NAME}`}
              <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
            </button>
          ) : !canManageAi ? (
            <p className="mt-2 text-xs text-dash-faint">
              Pide al administrador de la empresa que la active.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
