"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  CircleIcon,
} from "@hugeicons/core-free-icons";
import { TONE_TEXT_CLASS, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { AI_ACTION_KINDS, type AiActionKind } from "./actionKinds";
import { PILLAR_POINTS, type PillarState } from "./companyKnowledge";
import type { AiActionLink } from "./useAiActionLinks";
import {
  AI_KIND_TONE,
  CARD_CLASS,
  METER_FILL_CLASS,
  METER_TRACK_CLASS,
  META_CLASS,
  PILLAR_STATE_TONE,
  QUIET_LINK_CLASS,
  SPINNER_CLASS,
} from "./aiStyles";

/** Avance contra un tope (0–100): barra violeta plana, sin degradado ni animación. */
export function AiMeter({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(METER_TRACK_CLASS, className)}
    >
      <div className={METER_FILL_CLASS} style={{ width: `${clamped}%` }} />
    </div>
  );
}

/** Puntos cubiertos de una pregunta (uno por segmento). */
export function AiSegmentMeter({
  covered,
  total = PILLAR_POINTS,
}: {
  covered: number;
  total?: number;
}) {
  return (
    <span
      role="img"
      aria-label={`${covered} de ${total} puntos cubiertos`}
      className="flex shrink-0 gap-0.5"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 w-4 rounded-full",
            index < covered ? "bg-tint-violet-fg" : "bg-tint-violet",
          )}
        />
      ))}
    </span>
  );
}

export const PILLAR_STATE_META: Record<
  PillarState,
  { label: string; icon: IconSvgElement; tone: AppTone }
> = {
  complete: {
    label: "Completo",
    icon: CheckmarkCircle02Icon,
    tone: PILLAR_STATE_TONE.complete,
  },
  partial: {
    label: "Falta afinar",
    icon: AlertCircleIcon,
    tone: PILLAR_STATE_TONE.partial,
  },
  empty: {
    label: "Sin responder",
    icon: CircleIcon,
    tone: PILLAR_STATE_TONE.empty,
  },
};

/** Estado de una pregunta: ícono en un círculo teñido (siempre con texto para lectores). */
export function PillarStateIcon({ state }: { state: PillarState }) {
  const meta = PILLAR_STATE_META[state];
  return (
    <span
      className={cn(
        "inline-grid size-7 shrink-0 place-items-center rounded-full",
        TONE_TILE_CLASS[meta.tone],
      )}
    >
      <HugeiconsIcon icon={meta.icon} size={15} strokeWidth={1.8} />
      <span className="sr-only">{meta.label}</span>
    </span>
  );
}

/** Cuadro teñido con el ícono del tipo de acción (32 px; `sm` 22 px). */
export function AiKindTile({
  kind,
  size = "md",
}: {
  kind: AiActionKind;
  size?: "sm" | "md";
}) {
  const meta = AI_ACTION_KINDS[kind];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center",
        size === "sm" ? "size-[22px] rounded-[7px]" : "size-8 rounded-[10px]",
        TONE_TILE_CLASS[AI_KIND_TONE[kind]],
      )}
    >
      <HugeiconsIcon icon={meta.icon} size={size === "sm" ? 13 : 16} strokeWidth={1.8} />
    </span>
  );
}

/** Etiqueta mono del tipo, en el tono del tipo. */
export function AiKindLabel({
  kind,
  prefix,
}: {
  kind: AiActionKind;
  prefix?: string;
}) {
  const meta = AI_ACTION_KINDS[kind];
  return (
    <p className={cn(META_CLASS, "truncate")}>
      {prefix ? <span className="tabular-nums">{prefix} · </span> : null}
      <span className={TONE_TEXT_CLASS[AI_KIND_TONE[kind]]}>{meta.label}</span>
    </p>
  );
}

/**
 * Encabezado de tarjeta: cuadro de 22 px (la marca de IA en degradado o un tono), título en mono
 * y una línea de meta; a la derecha, la acción secundaria de la tarjeta.
 */
export function AiCardHeader({
  icon,
  tone,
  title,
  meta,
  action,
  className,
}: {
  icon: IconSvgElement;
  /** Sin tono: la marca de Kadesh AI (ícono en degradado sobre violeta tenue). */
  tone?: AppTone;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "inline-grid size-[22px] shrink-0 place-items-center rounded-[7px]",
              tone ? TONE_TILE_CLASS[tone] : "ai-urim-icon justify-center bg-tint-violet",
            )}
          >
            <HugeiconsIcon icon={icon} size={13} strokeWidth={1.8} />
          </span>
          <h3 className={cn(META_CLASS, "truncate text-dash-ink")}>{title}</h3>
        </div>
        {meta ? (
          <p className="mt-1.5 text-xs text-dash-muted">{meta}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/** Marco de tarjeta v2 (20 px, superficie, línea fina). */
export function AiCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={cn(CARD_CLASS, "p-4 sm:p-5", className)}>{children}</section>;
}

export function AiActionLinkButton({
  link,
  className,
}: {
  link: AiActionLink;
  className?: string;
}) {
  const content = (
    <>
      {link.label}
      <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
    </>
  );
  if (link.href) {
    return (
      <Link href={link.href} className={cn(QUIET_LINK_CLASS, className)}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={link.onClick}
      className={cn(QUIET_LINK_CLASS, className)}
    >
      {content}
    </button>
  );
}

/**
 * Lo que hace la IA mientras genera, paso por paso. Avanza con el tiempo y se
 * queda en el último paso hasta que llega la respuesta.
 */
export function AiThinking({
  title,
  steps,
  intervalMs = 1100,
}: {
  title: string;
  steps: readonly string[];
  intervalMs?: number;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((current) => Math.min(current + 1, steps.length - 1));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, steps.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-dash-line bg-dash-surface-2 p-4"
    >
      <p className="flex items-center gap-2.5 font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] text-dash-ink">
        <span
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-tint-violet-fg border-t-transparent motion-reduce:animate-none"
          aria-hidden="true"
        />
        {title}
      </p>
      <ul className="mt-3 space-y-2">
        {steps.map((step, index) => {
          const done = index < active;
          const current = index === active;
          return (
            <li
              key={step}
              className={cn(
                "flex items-center gap-2.5 text-sm",
                done
                  ? "text-dash-muted"
                  : current
                    ? "font-medium text-dash-ink"
                    : "text-dash-faint",
              )}
            >
              {done ? (
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={16}
                  className="shrink-0 text-tint-green-fg"
                />
              ) : current ? (
                <span className="size-4 shrink-0 rounded-full border-2 border-tint-violet-fg" />
              ) : (
                <span className="size-4 shrink-0 rounded-full border-2 border-dash-line-strong" />
              )}
              {step}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Cargador neutro en tinta (sustituye a los naranjas). */
export function AiSpinner({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn(SPINNER_CLASS, "size-8", className)} />;
}
