"use client";

import { useMemo, useImperativeHandle, forwardRef } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Location01Icon,
  Radar01Icon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { getCategoryLabel } from "../helpers/category";
import { SupportContactSection } from "kadesh/components/shared";
import { ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { META_CLASS } from "../clientesStyles";
import { useCompanyLeadLocations } from "./hooks/useCompanyLeadLocations";
import {
  UNCATEGORIZED_LEAD_CATEGORY,
  buildLeadCategoryStats,
} from "./leadCategoryColors";
import type { LeadSyncSource } from "./hooks";

export interface LeadsStatsCardsHandle {
  refetch: () => void;
}

/** Result of the last search on this visit (local state of the section; no request). */
export interface LeadsLastSearch {
  created: number;
  alreadyInDb: number;
  skippedLowRating: number;
  source: LeadSyncSource;
}

interface LeadsStatsCardsProps {
  lastSearch?: LeadsLastSearch | null;
}

function lastSearchNote(search: LeadsLastSearch): string {
  const parts = [search.created === 1 ? "nuevo" : "nuevos"];
  if (search.alreadyInDb > 0) parts.push(`${search.alreadyInDb} ya estaban en Kadesh`);
  if (search.source === "google" && search.skippedLowRating > 0) {
    parts.push(`${search.skippedLowRating} omitidos por rating`);
  }
  return parts.join(" · ");
}

/**
 * Brand v2 (2026-12-21): one bordered strip (clients obtained, categories, last search) with
 * tinted icon tiles, then one card with a row per category (its map dot and a bar in the same
 * color). Category colors come from `leadCategoryColors.ts`: same dot on the map and here.
 */
const LeadsStatsCards = forwardRef<LeadsStatsCardsHandle, LeadsStatsCardsProps>(
  function LeadsStatsCards({ lastSearch = null }, ref) {
    const { leads, loading, companyId, refetch } = useCompanyLeadLocations();

    useImperativeHandle(ref, () => ({ refetch }), [refetch]);

    const { total, categories } = useMemo(
      () => buildLeadCategoryStats(leads),
      [leads],
    );

    if (loading || !companyId) return null;
    if (total === 0 && !lastSearch) return null;

    const cells: Array<{
      key: string;
      label: string;
      value: string;
      note?: string;
      icon: IconSvgElement;
      tone: AppTone;
    }> = [];
    if (total > 0) {
      cells.push(
        {
          key: "total",
          label: "Total de clientes obtenidos",
          value: total.toLocaleString("es-MX"),
          icon: Location01Icon,
          tone: "blue",
        },
        {
          key: "categories",
          label: "Categorías",
          value: categories.length.toLocaleString("es-MX"),
          icon: Tag01Icon,
          tone: "amber",
        },
      );
    }
    if (lastSearch) {
      cells.push({
        key: "last-search",
        label: "Última búsqueda",
        value: lastSearch.created.toLocaleString("es-MX"),
        note: lastSearchNote(lastSearch),
        icon: Radar01Icon,
        tone: "teal",
      });
    }

    return (
      <div className="space-y-4">
        <section
          aria-label="Resumen de clientes obtenidos"
          className={cn(
            "grid grid-cols-2 rounded-[20px] border border-dash-line bg-dash-surface",
            cells.length === 3 && "sm:grid-cols-3",
          )}
        >
          {cells.map((cell, index) => (
            <div
              key={cell.key}
              className={cn(
                "min-w-0 px-4 py-4 sm:px-[18px]",
                // Phones: two cells per row, the third one full width below.
                cells.length === 1 && "col-span-2",
                index === 1 && "border-l border-dash-line",
                index === 2 &&
                  "col-span-2 border-t border-dash-line sm:col-span-1 sm:border-t-0 sm:border-l",
              )}
            >
              <p className={cn(META_CLASS, "flex items-center gap-2 text-[0.64rem]")}>
                <ToneIcon icon={cell.icon} tone={cell.tone} />
                <span className="min-w-0">{cell.label}</span>
              </p>
              <p className="mt-2 truncate font-k-display text-[1.65rem] leading-none font-bold tracking-[-0.04em] text-dash-ink tabular-nums sm:text-[1.9rem]">
                {cell.value}
              </p>
              {cell.note ? (
                <p className="mt-1.5 text-xs text-dash-muted">{cell.note}</p>
              ) : null}
            </div>
          ))}
        </section>

        {categories.length > 0 && (
          <section className="rounded-[20px] border border-dash-line bg-dash-surface p-4 sm:p-5">
            <h4 className={cn(META_CLASS, "flex items-center gap-2")}>
              <ToneIcon icon={Tag01Icon} tone="amber" size="card" />
              Clientes por categoría
            </h4>
            <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((item) => {
                const label =
                  item.category === UNCATEGORIZED_LEAD_CATEGORY
                    ? "Sin categoría"
                    : getCategoryLabel(item.category);
                const pct =
                  total > 0 ? ((item.count / total) * 100).toFixed(0) : "0";
                return (
                  <li
                    key={item.category}
                    className="py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.hex }}
                        aria-hidden
                      />
                      <span
                        className="min-w-0 flex-1 break-words text-sm font-medium text-dash-ink"
                        title={label}
                      >
                        {label}
                      </span>
                      <span className="font-k-mono text-[0.68rem] font-medium text-dash-muted tabular-nums">
                        {pct}%
                      </span>
                      <span className="w-8 text-right font-k-display text-base font-bold tracking-[-0.02em] text-dash-ink tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div
                      className="mt-2 ml-5 h-1 overflow-hidden rounded-full bg-dash-surface-2"
                      aria-hidden
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: item.hex }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {total > 0 && (
          <SupportContactSection
            whatsappMessage="Hola KADESH, tengo una consulta sobre mis clientes obtenidos."
            emailSubject="Consulta sobre clientes obtenidos — KADESH"
          />
        )}
      </div>
    );
  },
);

export default LeadsStatsCards;
