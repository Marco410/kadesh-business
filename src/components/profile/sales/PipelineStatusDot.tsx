import {
  PIPELINE_STATUS_DOT_CLASS,
  PIPELINE_STATUS_DOT_FALLBACK,
  PIPELINE_STATUS_TONE,
  type PipelineStatusTone,
} from "kadesh/constants/constans";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";

/**
 * UI label for a pipeline status: drops the "04 - " order prefix and uses sentence case
 * ("04 - Sin Respuesta" → "Sin respuesta"). The stored value does not change.
 */
export function pipelineStatusLabel(status: string): string {
  const label = status.replace(/^\d+\s*-\s*/, "").trim();
  if (!label) return status;
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
}

/** Tint tone of a status family (gray, blue, amber, green, red); unknown or empty → gray. */
export function pipelineStatusTone(status: string | null | undefined): PipelineStatusTone {
  return (status && PIPELINE_STATUS_TONE[status]) || "gray";
}

/** Tinted pill classes (background + text) for a status family. */
export function pipelineStatusPillClass(status: string | null | undefined): string {
  return TONE_TILE_CLASS[pipelineStatusTone(status)];
}

/**
 * Pipeline status marker.
 * - `dot` (default): 8px colored dot for tight spots (one color per family, `PIPELINE_STATUS_DOT_CLASS`).
 * - `pill`: color layer badge, tinted by family with a small currentColor dot and the label.
 */
export function PipelineStatusDot({
  status,
  variant = "dot",
  label,
  size = "md",
  surface = "base",
  className,
}: {
  status: string | null | undefined;
  variant?: "dot" | "pill";
  /** Pill text; defaults to `pipelineStatusLabel(status)`. */
  label?: string;
  /** Pill height: `md` 26px (tables, headers), `sm` 22px (cards, lists). */
  size?: "sm" | "md";
  /** `muted`: the pill sits on a gray surface (board column), so the gray family uses the card surface. */
  surface?: "base" | "muted";
  className?: string;
}) {
  if (variant === "pill") {
    const text = label ?? (status ? pipelineStatusLabel(status) : "");
    const toneClass =
      surface === "muted" && pipelineStatusTone(status) === "gray"
        ? "bg-dash-surface text-tint-gray-fg"
        : pipelineStatusPillClass(status);
    return (
      <span
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full font-semibold",
          size === "md" ? "h-[26px] px-2.5 text-[0.8rem]" : "h-[22px] px-2 text-[0.74rem]",
          toneClass,
          className,
        )}
      >
        <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
        <span className="truncate">{text}</span>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        (status && PIPELINE_STATUS_DOT_CLASS[status]) ?? PIPELINE_STATUS_DOT_FALLBACK,
        className,
      )}
    />
  );
}
