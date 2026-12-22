import { PROJECT_STATUS_TONE, type ProjectStatusTone } from "kadesh/constants/constans";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";

/** Tint tone of a project status; unknown or empty → gray. */
export function projectStatusTone(status: string | null | undefined): ProjectStatusTone {
  return (status && PROJECT_STATUS_TONE[status]) || "gray";
}

/**
 * Color layer pill for a project status: tinted by family with a small currentColor dot
 * (same shape as `QuotationStatusPill` and `PipelineStatusDot variant="pill"`).
 */
export function ProjectStatusPill({
  status,
  fallbackLabel = "—",
  size = "md",
  className,
}: {
  status: string | null | undefined;
  /** Label when the status is empty. */
  fallbackLabel?: string;
  /** `md` 26px (tables, headers), `sm` 22px (phone list). */
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        size === "md" ? "h-[26px] px-2.5 text-[0.8rem]" : "h-[22px] px-2 text-[0.74rem]",
        TONE_TILE_CLASS[projectStatusTone(status)],
        className,
      )}
    >
      <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
      {status || fallbackLabel}
    </span>
  );
}
