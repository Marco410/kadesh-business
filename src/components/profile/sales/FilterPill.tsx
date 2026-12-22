"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS, META_CLASS } from "./clientesStyles";

const DESKTOP_QUERY = "(min-width: 768px)";

interface FilterPillProps {
  /** Stable key, also used as `data-filter-pill` (tests, screenshots). */
  name: string;
  label: string;
  /** Human-readable active value. When set, the pill turns ink and shows a clear button. */
  activeValue: string | null;
  onClear: () => void;
  /** Wider popover for grouped fields (location). */
  wide?: boolean;
  /**
   * On phones the pill does not open its popover (it would not fit next to other pills):
   * it calls this instead, which opens the full filters sheet.
   */
  onOpenOnPhone: () => void;
  /** Popover content; `close` closes it (e.g. after picking an option). */
  children: (close: () => void) => ReactNode;
}

/**
 * Toolbar filter pill (brand v2): a rounded-full button that opens a small popover with the
 * same control the old filter card had. Active value → ink pill with the value and an ×.
 * Closes on Escape (focus back to the pill) and on outside click.
 */
export default function FilterPill({
  name,
  label,
  activeValue,
  onClear,
  wide = false,
  onOpenOnPhone,
  children,
}: FilterPillProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isActive = activeValue != null && activeValue !== "";

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>(
        "input, select, button, [tabindex]:not([tabindex='-1'])",
      );
      first?.focus();
    }, 0);
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleTrigger = () => {
    if (!window.matchMedia(DESKTOP_QUERY).matches) {
      onOpenOnPhone();
      return;
    }
    setOpen((prev) => !prev);
  };

  return (
    // Inactive pills live in the phone "Filtros" sheet; active ones stay visible as chips.
    <div
      ref={rootRef}
      data-filter-pill={name}
      className={cn("relative shrink-0", !isActive && "hidden md:block")}
    >
      <div
        className={cn(
          "inline-flex h-[42px] items-center rounded-full border text-sm font-medium transition-colors",
          isActive
            ? "border-dash-ink bg-dash-ink text-dash-on-ink"
            : "border-dash-line-strong bg-dash-surface text-dash-ink hover:bg-dash-hover",
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={handleTrigger}
          className={cn(
            "inline-flex h-full max-w-[16rem] items-center gap-1.5 rounded-full whitespace-nowrap",
            isActive ? "pr-1 pl-3.5" : "px-3.5",
            FOCUS_RING_CLASS,
          )}
        >
          <span className="truncate">
            {isActive ? `${label}: ${activeValue}` : label}
          </span>
          {!isActive ? (
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={15}
              aria-hidden="true"
              className={cn("shrink-0 transition-transform", open && "rotate-180")}
            />
          ) : null}
        </button>
        {isActive ? (
          <button
            type="button"
            onClick={() => {
              onClear();
              setOpen(false);
              triggerRef.current?.focus();
            }}
            aria-label={`Quitar filtro de ${label.toLowerCase()}`}
            className={cn(
              "mr-1 inline-grid size-8 place-items-center rounded-full hover:bg-[color-mix(in_srgb,var(--dash-on-ink)_14%,transparent)]",
              FOCUS_RING_CLASS,
            )}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {open ? (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={`Filtrar por ${label.toLowerCase()}`}
          className={cn(
            "clientes-pop-in absolute top-full left-0 z-40 mt-2 rounded-2xl border border-dash-line bg-dash-surface p-3 text-dash-ink shadow-dash",
            wide ? "w-[20rem]" : "w-[18rem]",
          )}
        >
          <p className={cn(META_CLASS, "mb-2")}>{label}</p>
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}
