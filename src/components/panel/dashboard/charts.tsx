"use client";

import { ColumnBars, HBarList, TONE_FILL_CLASS, type AppTone } from "kadesh/components/app-shell";
import { PIPELINE_BAR_COLORS } from "./constants";
import type { NamedCount, PipelineBar, WeeklyBar } from "./aggregate";
import { barGrowDelay } from "./motion";
import {
  PipelineStatusDot,
  pipelineStatusLabel,
  pipelineStatusTone,
} from "kadesh/components/profile/sales/PipelineStatusDot";
import { cn } from "kadesh/utils/cn";

/** Neutral bar fill (v2): ink at low opacity, so it works in light and dark. */
export const NEUTRAL_BAR_CLASS = "bg-dash-ink/25";
/** Highlighted bar (v2): solid accent, only on the peak. */
export const PEAK_BAR_CLASS = "bg-[#f7945e]";

/**
 * Color layer (2026-12-21): a bar in its subject's tone. The peak is solid; the rest of the bars
 * are the same tone at lower strength, so the highest one still reads first. No gradients.
 */
function toneBarClass(tone: AppTone, isPeak: boolean): string {
  return cn(TONE_FILL_CLASS[tone], !isPeak && "opacity-45");
}

function peakIndexOf(counts: number[]): number {
  return counts.reduce((best, count, index) => (count > (counts[best] ?? -1) ? index : best), 0);
}

/**
 * Clientes por etapa. `variant="neutral"` (brand v2): punto de color por familia junto a la etapa,
 * barras neutras y la etapa con más clientes en naranja, sin animación de entrada.
 * `variant="tinted"` (Inicio, capa de color): la etapa como píldora teñida por familia y la barra
 * en el tono de la familia (la etapa con más clientes, sólida).
 * Por defecto (Operaciones) sigue con una barra de color por etapa.
 */
export function PipelineBars({
  bars,
  variant = "status-colors",
}: {
  bars: PipelineBar[];
  variant?: "status-colors" | "neutral" | "tinted";
}) {
  const max = Math.max(...bars.map((bar) => bar.count), 1);
  const total = bars.reduce((sum, bar) => sum + bar.count, 0);

  if (bars.length === 0) {
    return (
      <p className="text-sm text-dash-muted">
        Aún no hay clientes en el pipeline. Extrae o da de alta leads para ver
        la distribución.
      </p>
    );
  }

  if (variant === "tinted") {
    const peak = peakIndexOf(bars.map((bar) => bar.count));
    return (
      <ul className="space-y-2" aria-label="Clientes por etapa del pipeline">
        {bars.map((bar, index) => {
          const width = Math.max((bar.count / max) * 100, 2);
          const share = total > 0 ? Math.round((bar.count / total) * 100) : 0;
          const isPeak = index === peak && bar.count > 0;
          return (
            <li
              key={bar.status}
              className="grid grid-cols-[minmax(0,9rem)_1fr_2rem] items-center gap-3 sm:grid-cols-[11rem_1fr_2.25rem]"
            >
              <span className="flex min-w-0">
                <PipelineStatusDot status={bar.status} variant="pill" size="sm" />
              </span>
              <div className="h-2 overflow-hidden rounded-full bg-dash-surface-2">
                <div
                  className={cn("h-full rounded-full", toneBarClass(pipelineStatusTone(bar.status), isPeak))}
                  style={{ width: `${width}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-right text-sm font-semibold tabular-nums",
                  isPeak ? "text-dash-ink" : "text-dash-soft",
                )}
              >
                {bar.count}
                <span className="sr-only"> ({share}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  if (variant === "neutral") {
    const peak = peakIndexOf(bars.map((bar) => bar.count));
    return (
      <ul className="space-y-2.5" aria-label="Clientes por etapa del pipeline">
        {bars.map((bar, index) => {
          const width = Math.max((bar.count / max) * 100, 2);
          const share = total > 0 ? Math.round((bar.count / total) * 100) : 0;
          return (
            <li
              key={bar.status}
              className="grid grid-cols-[minmax(0,8.5rem)_1fr_2rem] items-center gap-3 sm:grid-cols-[10rem_1fr_2.25rem]"
            >
              <span className="flex min-w-0 items-center gap-2 text-sm text-dash-ink">
                <PipelineStatusDot status={bar.status} />
                <span className="truncate">{pipelineStatusLabel(bar.status)}</span>
              </span>
              <div className="h-2 overflow-hidden rounded-full bg-dash-surface-2">
                <div
                  className={cn(
                    "h-full rounded-full",
                    index === peak && bar.count > 0 ? PEAK_BAR_CLASS : NEUTRAL_BAR_CLASS,
                  )}
                  style={{ width: `${width}%` }}
                />
              </div>
              <span className="text-right text-sm font-semibold tabular-nums text-dash-soft">
                {bar.count}
                <span className="sr-only"> ({share}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="space-y-2" aria-label="Clientes por etapa del pipeline">
      {bars.map((bar, index) => {
        const width = Math.max((bar.count / max) * 100, 2);
        const color = PIPELINE_BAR_COLORS[bar.status] ?? "#737373";
        const share = total > 0 ? Math.round((bar.count / total) * 100) : 0;
        return (
          <li
            key={bar.status}
            className="grid grid-cols-[9rem_1fr_2.25rem] gap-2.5 items-center"
          >
            <span className="truncate text-sm font-medium text-dash-ink">
              {bar.label}
            </span>
            <div className="h-3 rounded-full bg-dash-surface-2 overflow-hidden">
              <div
                className="h-full rounded-full dashboard-bar-grow"
                style={{
                  width: `${width}%`,
                  backgroundColor: color,
                  animationDelay: barGrowDelay(index, false),
                }}
              />
            </div>
            <span className="text-right text-sm tabular-nums text-dash-muted">
              {bar.count}
              <span className="sr-only"> ({share}%)</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Barras por semana (la última es la semana en curso, rayada). Usa `ColumnBars` del shell. */
export function WeeklyBars({
  bars,
  ariaLabel = "Clientes nuevos por semana",
  unitLabel = "clientes",
  tone,
}: {
  bars: WeeklyBar[];
  ariaLabel?: string;
  unitLabel?: string;
  /** Color layer: bars in this tone (peak solid) instead of neutral bars with an orange peak. */
  tone?: AppTone;
}) {
  return (
    <ColumnBars
      points={bars.map((bar, index) => ({
        key: bar.weekStart,
        label: bar.label,
        value: bar.count,
        current: index === bars.length - 1,
        title: `Semana del ${bar.label}: ${bar.count} ${unitLabel}`,
      }))}
      ariaLabel={ariaLabel}
      unitLabel={unitLabel}
      heightClass="h-40"
      flat
      barClass={tone ? toneBarClass(tone, false) : undefined}
      peakClass={tone ? toneBarClass(tone, true) : undefined}
    />
  );
}

/**
 * Ranking horizontal. Sin tono: barras neutras y la mayor en naranja. Con `tone` (capa de color),
 * todas en el tono del tema de la tarjeta; con `toneByKey` (estados), cada barra en el tono de su
 * estado. En ambos casos la mayor va sólida. Usa `HBarList` del shell.
 */
export function ShareBars({
  items,
  emptyLabel,
  tone,
  toneByKey,
}: {
  items: NamedCount[];
  emptyLabel: string;
  tone?: AppTone;
  toneByKey?: Record<string, AppTone>;
}) {
  const peak = peakIndexOf(items.map((item) => item.count));
  return (
    <HBarList
      flat
      emptyLabel={emptyLabel}
      items={items.map((item, index) => {
        const isPeak = index === peak && item.count > 0;
        const itemTone = toneByKey ? (toneByKey[item.key] ?? "gray") : tone;
        return {
          ...item,
          barClass: itemTone
            ? toneBarClass(itemTone, isPeak)
            : isPeak
              ? PEAK_BAR_CLASS
              : NEUTRAL_BAR_CLASS,
        };
      })}
    />
  );
}
