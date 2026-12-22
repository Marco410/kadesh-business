"use client";

import { useRef, type KeyboardEvent } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

export type ChipItem<T extends string> = {
  id: T;
  label: string;
  icon?: IconSvgElement;
};

type ChipGroupProps<T extends string> = {
  items: readonly ChipItem<T>[];
  value: T | null;
  onChange: (id: T) => void;
  ariaLabel: string;
  /** Prefix for tab/panel ids. Pair the panel with `chipPanelProps(idPrefix)`. */
  idPrefix: string;
  /** `tabs` switches a panel; `radio` picks a value (day, time slot). */
  mode?: "tabs" | "radio";
  /** `scroll` keeps one row (scrolls sideways on phones); `wrap` breaks into lines. */
  layout?: "scroll" | "wrap";
  className?: string;
};

/**
 * Ink-selected segmented chips (DESIGN.md → ChipGroup): the selected one is solid ink, the rest
 * sit on the tile tone. Keyboard: arrows move and select, Home/End jump. Accent is not used here:
 * it stays for the main action.
 */
export default function ChipGroup<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  idPrefix,
  mode = "tabs",
  layout = "scroll",
  className = "",
}: ChipGroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const isTabs = mode === "tabs";
  const focusableIndex = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    onChange(items[next].id);
    refs.current[next]?.focus();
  };

  const container =
    layout === "scroll"
      ? "inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      : "inline-flex max-w-full flex-wrap gap-1 rounded-[1.6rem] p-1";

  return (
    <div role={isTabs ? "tablist" : "radiogroup"} aria-label={ariaLabel} className={`${container} bg-k-tile ${className}`}>
      {items.map((item, index) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            id={`${idPrefix}-chip-${item.id}`}
            role={isTabs ? "tab" : "radio"}
            aria-selected={isTabs ? selected : undefined}
            aria-checked={isTabs ? undefined : selected}
            aria-controls={isTabs ? `${idPrefix}-panel` : undefined}
            tabIndex={index === focusableIndex ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.25 text-[0.9rem] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-k-accent-strong ${
              selected ? "bg-k-ink text-k-on-ink" : "text-k-ink-body hover:bg-k-surface hover:text-k-ink"
            }`}
          >
            {item.icon ? <HugeiconsIcon icon={item.icon} size={16} aria-hidden /> : null}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/** Props for the panel a `ChipGroup` in `tabs` mode controls. */
export function chipPanelProps(idPrefix: string, selectedId: string) {
  return {
    id: `${idPrefix}-panel`,
    role: "tabpanel" as const,
    "aria-labelledby": `${idPrefix}-chip-${selectedId}`,
    tabIndex: 0,
  };
}
