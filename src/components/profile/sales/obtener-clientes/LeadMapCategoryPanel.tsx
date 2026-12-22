"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { getCategoryLabel } from "kadesh/components/profile/sales/helpers/category";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS, META_CLASS } from "../clientesStyles";
import { UNCATEGORIZED_LEAD_CATEGORY } from "./leadCategoryColors";

export interface LeadMapPanelCategory {
  category: string;
  hex: string;
  count: number;
}

const FOCUS_RING = FOCUS_RING_CLASS;

function categoryLabel(category: string): string {
  if (category === UNCATEGORIZED_LEAD_CATEGORY) return "Sin categoría";
  return getCategoryLabel(category);
}

function CategorySwitch({ on, hex }: { on: boolean; hex: string }) {
  return (
    <span
      aria-hidden
      className={`relative h-6 w-11 shrink-0 rounded-full motion-safe:transition-colors motion-safe:duration-200 ${
        on ? "" : "bg-dash-surface-3"
      }`}
      style={on ? { backgroundColor: hex } : undefined}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm motion-reduce:transition-none motion-safe:transition-transform motion-safe:duration-200 ${
          on ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </span>
  );
}

export default function LeadMapCategoryPanel({
  categories,
  hiddenCategories,
  onToggle,
  onShowAll,
  onHideAll,
}: {
  categories: LeadMapPanelCategory[];
  hiddenCategories: ReadonlySet<string>;
  onToggle: (category: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  if (categories.length === 0) return null;

  const visibleCount = categories.filter(
    (item) => !hiddenCategories.has(item.category),
  ).length;
  const allVisible = visibleCount === categories.length;
  const allHidden = visibleCount === 0;

  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-10 w-[min(17.5rem,calc(100%-5rem))] sm:bottom-4 sm:left-4">
      <div className="pointer-events-auto flex max-h-[min(22rem,46vh)] flex-col overflow-hidden rounded-[18px] border border-dash-line bg-dash-surface shadow-dash">
        <div className="flex items-center gap-2 pr-1 pl-3.5">
          <p className={cn(META_CLASS, "text-[0.64rem]")}>Categorías</p>
          <p className="ml-auto font-k-mono text-[0.64rem] font-medium text-dash-faint tabular-nums">
            {visibleCount} en el mapa
          </p>
          <button
            type="button"
            aria-expanded={!isCollapsed}
            aria-controls="lead-map-categories"
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-dash-muted motion-safe:transition-colors motion-safe:duration-150 hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING}`}
          >
            <HugeiconsIcon
              icon={isCollapsed ? ArrowUp01Icon : ArrowDown01Icon}
              size={18}
              aria-hidden
            />
            <span className="sr-only">
              {isCollapsed ? "Mostrar categorías" : "Ocultar categorías"}
            </span>
          </button>
        </div>
        <div
          id="lead-map-categories"
          className={`grid min-h-0 motion-reduce:transition-none motion-safe:transition-[grid-template-rows] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.2,0,0,1)] ${
            isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
          }`}
        >
          <div className="overflow-hidden" inert={isCollapsed}>
            <ul className="max-h-[min(16rem,34vh)] space-y-0.5 overflow-y-auto px-1.5 pb-1.5">
          {categories.map((item) => {
            const label = categoryLabel(item.category);
            const isVisible = !hiddenCategories.has(item.category);
            return (
              <li key={item.category}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isVisible}
                  onClick={() => onToggle(item.category)}
                  className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 text-left motion-safe:transition-colors motion-safe:duration-150 hover:bg-dash-hover ${FOCUS_RING}`}
                >
                  <span
                    className={`size-2.5 shrink-0 rounded-full motion-safe:transition-opacity motion-safe:duration-200 ${
                      isVisible ? "opacity-100" : "opacity-35"
                    }`}
                    style={{ backgroundColor: item.hex }}
                    aria-hidden
                  />
                  <span
                    className={`min-w-0 flex-1 break-words text-sm font-medium ${
                      isVisible
                        ? "text-dash-ink"
                        : "text-dash-faint"
                    }`}
                  >
                    {label}
                  </span>
                  <span
                    className={`shrink-0 font-k-mono text-[0.7rem] font-medium tabular-nums ${
                      isVisible ? "text-dash-muted" : "text-dash-faint"
                    }`}
                  >
                    {item.count}
                  </span>
                  <CategorySwitch on={isVisible} hex={item.hex} />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="grid grid-cols-2 border-t border-dash-line">
          <button
            type="button"
            onClick={onHideAll}
            disabled={allHidden}
            className={`min-h-11 cursor-pointer font-k-display text-xs font-semibold text-dash-soft motion-safe:transition-colors motion-safe:duration-150 hover:bg-dash-hover hover:text-dash-ink disabled:cursor-default disabled:opacity-35 ${FOCUS_RING}`}
          >
            Quitar todos
          </button>
          <button
            type="button"
            onClick={onShowAll}
            disabled={allVisible}
            className={`min-h-11 cursor-pointer border-l border-dash-line font-k-display text-xs font-semibold text-dash-soft motion-safe:transition-colors motion-safe:duration-150 hover:bg-dash-hover hover:text-dash-ink disabled:cursor-default disabled:opacity-35 ${FOCUS_RING}`}
          >
            Ver todos
          </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
