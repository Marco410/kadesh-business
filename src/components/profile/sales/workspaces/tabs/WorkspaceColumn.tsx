import type React from "react";
import { COLUMN_CLASS } from "kadesh/components/profile/sales/workspaces/workspaceStyles";

export interface WorkspaceColumnProps {
  title: string;
  count: number;
  action?: React.ReactNode;
  children: React.ReactNode;
  /** Tailwind class of the status dot (family fill, see `crmStatusDotClass`). */
  dotClassName?: string;
  /** Ink ring while a card is dragged over the column. */
  highlighted?: boolean;
  className?: string;
}

/** Board column (brand v2): muted surface, mono header with the status dot and the count. */
export default function WorkspaceColumn({
  title,
  count,
  action,
  children,
  dotClassName,
  highlighted = false,
  className,
}: WorkspaceColumnProps) {
  return (
    <section
      aria-label={title}
      className={`${COLUMN_CLASS} ${
        highlighted ? "border-dash-ink ring-2 ring-dash-ink/25" : "border-dash-line"
      } ${className ?? ""}`}
    >
      <header className="flex items-center gap-2.5 px-3.5 pt-3 pb-2.5">
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${dotClassName ?? "bg-tint-gray-fg"}`}
        />
        <h3
          className="min-w-0 flex-1 truncate font-k-mono text-[0.7rem] font-medium uppercase tracking-[0.07em] text-dash-soft"
          title={title}
        >
          {title}
        </h3>
        {action}
        <span className="font-k-display text-base font-bold tabular-nums tracking-[-0.02em] text-dash-ink">
          {count}
        </span>
      </header>
      <div className="flex max-h-[min(64vh,560px)] min-h-[200px] flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
        {children}
      </div>
    </section>
  );
}
