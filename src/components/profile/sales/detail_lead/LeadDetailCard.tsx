import type { ReactNode } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { GHOST_PILL_CLASS, META_CLASS } from "../clientesStyles";
import { CARD_CLASS, CARD_TITLE_CLASS, INPUT_CLASS } from "./detailLeadStyles";
import { ToneIcon, TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell";

/** One definition-list row: muted label, ink value (stacked in narrow cards, side by side from an 18rem card). */
export function Field({
  label,
  value,
  children,
}: {
  label: string;
  value?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-dash-line py-2.5 text-sm last:border-0 @[18rem]:grid-cols-[7.5rem_1fr]">
      <dt className="shrink-0 text-dash-muted">{label}</dt>
      <dd className="min-w-0 break-words text-dash-ink">
        {children ?? (value != null && value !== "" ? String(value) : "—")}
      </dd>
    </div>
  );
}

/** Surface card with a mono uppercase title (no colored header bar). */
export function SectionCard({
  title,
  icon,
  tone = "gray",
  className = "",
  children,
}: {
  title: string;
  /** Color layer: 22px tinted tile before the mono title. */
  icon?: IconSvgElement;
  tone?: AppTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`@container ${CARD_CLASS} px-4 pt-4 pb-2 sm:px-5 ${className}`.trim()}>
      <h2 className={cn(CARD_TITLE_CLASS, icon && "flex items-center gap-2")}>
        {icon ? <ToneIcon icon={icon} tone={tone} size="card" /> : null}
        {title}
      </h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

/**
 * One cell of the "Pipeline y trabajo" strip: mono label, big count and a small ghost action.
 * Without `onAction` (feature not in the plan) the cell is dimmed and has no button.
 */
export function WorkStatCell({
  label,
  count,
  icon,
  cta,
  ariaLabel,
  onAction,
  tone = "gray",
  className,
}: {
  label: string;
  count: number;
  icon: IconSvgElement;
  cta: string;
  ariaLabel: string;
  onAction?: () => void;
  /** Color layer: tinted 26px tile for the icon (gray when omitted). */
  tone?: AppTone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col bg-dash-surface px-4 py-4 sm:px-[18px]",
        !onAction && "opacity-50",
        className,
      )}
    >
      <p className={cn(META_CLASS, "flex items-center gap-2")}>
        <span
          aria-hidden="true"
          className={cn("grid size-[26px] shrink-0 place-items-center rounded-lg", TONE_TILE_CLASS[tone])}
        >
          <HugeiconsIcon icon={icon} size={14} strokeWidth={1.8} />
        </span>
        <span className="min-w-0 truncate">{label}</span>
      </p>
      <p className="mt-2 font-k-display text-[1.65rem] leading-none font-bold tracking-[-0.04em] text-dash-ink tabular-nums sm:text-[1.9rem]">
        {count}
      </p>
      {onAction ? (
        <button
          type="button"
          onClick={onAction}
          aria-label={ariaLabel}
          className={cn(GHOST_PILL_CLASS, "mt-3 h-8 w-fit px-3 text-xs")}
        >
          <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2} aria-hidden="true" />
          {cta}
        </button>
      ) : null}
    </div>
  );
}

export const leadInputClassName = INPUT_CLASS;

export function asExternalHref(value: string): string | null {
  const t = value.trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  return `https://${t}`;
}
