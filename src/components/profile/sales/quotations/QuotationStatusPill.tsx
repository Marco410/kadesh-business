import {
  QUOTATION_STATUS_OPTIONS,
  QUOTATION_STATUS_TONE,
  type QuotationStatus,
  type QuotationStatusTone,
} from "kadesh/constants/constans";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";

/** Tint tone of a quotation status; unknown or empty → gray. */
export function quotationStatusTone(
  status: string | null | undefined,
): QuotationStatusTone {
  return (status && QUOTATION_STATUS_TONE[status as QuotationStatus]) || "gray";
}

/**
 * Color layer pill for a quotation status: tinted by family with a small currentColor dot
 * (same shape as `PipelineStatusDot variant="pill"`).
 */
export function QuotationStatusPill({
  status,
  fallbackLabel = "—",
  size = "md",
  className,
}: {
  status: string | null | undefined;
  /** Label when the status is empty or unknown. */
  fallbackLabel?: string;
  /** `md` 26px (tables, headers), `sm` 22px (phone list). */
  size?: "sm" | "md";
  className?: string;
}) {
  const label =
    QUOTATION_STATUS_OPTIONS.find((opt) => opt.value === status)?.label ??
    fallbackLabel;
  return (
    <span
      className={cn(
        "inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        size === "md"
          ? "h-[26px] px-2.5 text-[0.8rem]"
          : "h-[22px] px-2 text-[0.74rem]",
        TONE_TILE_CLASS[quotationStatusTone(status)],
        className,
      )}
    >
      <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
      {label}
    </span>
  );
}
