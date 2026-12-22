"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  RefreshIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { formatDate } from "kadesh/utils/format-date";
import type { NavAccessContext } from "kadesh/components/profile/usuarios/can";
import { KADESH_URIM_AI_NAME } from "kadesh/components/profile/ai/constants";
import { useDailyDigest } from "kadesh/components/profile/ai/useDailyDigest";
import { useAiActionLinks } from "kadesh/components/profile/ai/useAiActionLinks";
import { AiThinking } from "kadesh/components/profile/ai/AiVisuals";
import { ExpandableCopy } from "kadesh/components/profile/ai/ExpandableCopy";
import {
  AI_ACTION_KINDS,
  classifyAiAction,
} from "kadesh/components/profile/ai/actionKinds";
import { cn } from "kadesh/utils/cn";
import {
  AI_LINK_CLASS,
  FOCUS_RING_CLASS,
  GHOST_BUTTON_CLASS,
  INK_LINK_CLASS,
  META_CLASS,
} from "./dashboardStyles";

type DailyDigestCardProps = {
  companyId: string;
  canManageAi: boolean;
  isCompanyWide: boolean;
  remainingQuota?: number | null;
  onGenerated?: () => void;
  onConfigure?: () => void;
  /** Con él, cada paso enlaza a la pantalla que lo resuelve (si hay permiso). */
  navCtx?: NavAccessContext;
};

const DIGEST_SOURCES = [
  "Cotizaciones enviadas sin respuesta",
  "Clientes sin primer contacto",
  "Seguimientos vencidos",
  "Leads que se enfriaron",
] as const;

const DIGEST_STEPS = [
  "Revisando seguimientos vencidos",
  "Revisando cotizaciones sin respuesta",
  "Buscando clientes sin primer contacto",
  "Detectando leads fríos",
  "Eligiendo tus 3 pasos de hoy",
] as const;

const CARD_CLASS = "rounded-[20px] border border-dash-line bg-dash-surface p-5 md:p-6";

/** AI mark: the sparkles glyph in the Kadesh AI gradient, on a neutral tile. */
function AiMark() {
  return (
    <span className="ai-urim-icon grid size-10 shrink-0 place-items-center rounded-xl bg-dash-surface-2">
      <HugeiconsIcon icon={SparklesIcon} size={20} />
    </span>
  );
}

function DigestDescription({ isCompanyWide }: { isCompanyWide: boolean }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-dash-muted">
        {isCompanyWide
          ? `${KADESH_URIM_AI_NAME} revisa el pipeline de la empresa y te propone 3 siguientes pasos para hoy: a quién contactar, qué cotización empujar y qué seguimiento no puede esperar.`
          : `${KADESH_URIM_AI_NAME} revisa tus clientes y te propone 3 siguientes pasos para hoy: a quién contactar, qué cotización empujar y qué seguimiento no puede esperar.`}
      </p>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {DIGEST_SOURCES.map((source) => (
          <li
            key={source}
            className="flex items-center gap-2 text-sm text-dash-soft"
          >
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{
                background:
                  "linear-gradient(135deg, var(--ai-urim-purple), var(--ai-urim-blue))",
              }}
              aria-hidden
            />
            {source}
          </li>
        ))}
      </ul>
    </div>
  );
}

type LinkFor = ReturnType<typeof useAiActionLinks>;

/** The 3 steps as rows with dividers: number, kind, what to do and where to go. */
function DigestSteps({
  items,
  linkFor,
}: {
  items: Array<{ title: string; detail: string }>;
  linkFor: LinkFor;
}) {
  return (
    <ol className="divide-y divide-dash-line border-t border-dash-line">
      {items.map((item, index) => {
        const kind = classifyAiAction(item.title, item.detail);
        const meta = AI_ACTION_KINDS[kind];
        const link = linkFor(kind);
        return (
          <li
            key={`${item.title}-${index}`}
            className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-4 last:pb-0"
          >
            <span className="pt-0.5 font-k-mono text-[0.72rem] font-medium tabular-nums text-violet-700 dark:text-violet-300">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <p className={cn(META_CLASS, "flex items-center gap-1.5")}>
                <HugeiconsIcon icon={meta.icon} size={12} />
                {meta.label}
              </p>
              <p className="mt-1.5 font-k-display text-[1.02rem] font-semibold leading-snug tracking-[-0.01em] text-dash-ink">
                {item.title}
              </p>
              <div className="mt-1">
                <ExpandableCopy text={item.detail} />
              </div>
              {link ? (
                link.href ? (
                  <Link href={link.href} className={cn(INK_LINK_CLASS, "mt-2 inline-flex items-center gap-1 text-sm font-medium")}>
                    {link.label}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={link.onClick}
                    className={cn(INK_LINK_CLASS, "mt-2 inline-flex items-center gap-1 text-sm font-medium")}
                  >
                    {link.label}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                  </button>
                )
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Resumen del día de Kadesh AI: 3 siguientes pasos, cacheado por día.
 */
export function DailyDigestCard({
  companyId,
  canManageAi,
  isCompanyWide,
  remainingQuota,
  onGenerated,
  onConfigure,
  navCtx,
}: DailyDigestCardProps) {
  const digest = useDailyDigest({ companyId, remainingQuota, onGenerated });
  const linkFor = useAiActionLinks({ navCtx });
  const { insight, actions, configured } = digest;
  const title = isCompanyWide ? "Resumen del día" : "Tu resumen del día";
  const generateLabel = isCompanyWide
    ? "Generar el resumen del día"
    : "Generar mi resumen del día";

  if (digest.liveLoading && !configured) {
    return (
      <section className={CARD_CLASS} aria-hidden>
        <div className="h-20 rounded-xl dash-shimmer" />
      </section>
    );
  }

  if (!digest.isAiLive) {
    const configureLabel = configured
      ? "Probar conexión"
      : `Configurar ${KADESH_URIM_AI_NAME}`;
    return (
      <section className={CARD_CLASS}>
        <div className="flex items-start gap-3.5">
          <AiMark />
          <div className="min-w-0 flex-1">
            <p className={META_CLASS}>{KADESH_URIM_AI_NAME}</p>
            <h3 className="mt-1 font-k-display text-xl font-bold leading-tight tracking-[-0.015em] text-dash-ink">
              {title}
            </h3>
            <div className="mt-2">
              <DigestDescription isCompanyWide={isCompanyWide} />
            </div>
            {configured ? (
              <p className="mt-3 text-sm text-dash-muted">
                Prueba la conexión de {KADESH_URIM_AI_NAME} para desbloquearlo.
              </p>
            ) : null}
            {canManageAi ? (
              onConfigure ? (
                <button
                  type="button"
                  onClick={onConfigure}
                  className={cn(AI_LINK_CLASS, "mt-4")}
                >
                  {configureLabel}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
                </button>
              ) : (
                <Link href={Routes.panelAi} className={cn(AI_LINK_CLASS, "mt-4")}>
                  {configureLabel}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
                </Link>
              )
            ) : (
              <p className="mt-3 text-sm text-dash-faint">
                Pide al administrador de la empresa que active{" "}
                {KADESH_URIM_AI_NAME}.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={CARD_CLASS}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <AiMark />
          <div className="min-w-0">
            <h3 className="font-k-display text-xl font-bold leading-tight tracking-[-0.015em] text-dash-ink">
              {title}
            </h3>
            <p className={cn(META_CLASS, "mt-1 truncate")}>
              {KADESH_URIM_AI_NAME}
              {insight?.generatedAt ? ` · ${formatDate(insight.generatedAt)}` : ""}
            </p>
          </div>
        </div>
        {insight ? (
          <button
            type="button"
            onClick={() => void digest.generate(true)}
            disabled={digest.generating}
            title={digest.isManaged ? digest.creditHint : undefined}
            aria-label={digest.generating ? "Regenerando…" : "Regenerar"}
            className={cn(GHOST_BUTTON_CLASS, "h-9 px-3 sm:px-3.5")}
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              size={14}
              className={digest.generating ? "animate-spin motion-reduce:animate-none" : undefined}
            />
            <span className="hidden sm:inline">
              {digest.generating ? "Regenerando…" : "Regenerar"}
            </span>
          </button>
        ) : null}
      </div>

      {digest.generating ? (
        <AiThinking
          title={`${KADESH_URIM_AI_NAME} está revisando tu pipeline`}
          steps={DIGEST_STEPS}
        />
      ) : digest.error ? (
        <p className="text-sm text-[#c0392b] dark:text-[#ff7b6b]">
          No se pudo cargar el resumen del día. Inténtalo de nuevo en un
          momento.
        </p>
      ) : digest.loading ? (
        <div className="h-24 rounded-xl dash-shimmer" />
      ) : actions.length > 0 ? (
        <DigestSteps items={actions} linkFor={linkFor} />
      ) : (
        <div>
          <DigestDescription isCompanyWide={isCompanyWide} />
          <p className="mt-3 text-sm text-dash-faint">{digest.creditHint}</p>
          <button
            type="button"
            onClick={() => void digest.generate(false)}
            className={cn(
              "ai-urim-fill mt-4 inline-flex h-10 items-center gap-2 rounded-full px-4 font-k-display text-sm font-semibold tracking-[-0.01em]",
              FOCUS_RING_CLASS,
            )}
          >
            <HugeiconsIcon icon={SparklesIcon} size={16} />
            {generateLabel}
          </button>
        </div>
      )}
    </section>
  );
}
