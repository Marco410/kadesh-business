"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
  getVisiblePageItems,
  LEADS_PAGE_SIZES,
  type LeadsPageSize,
} from "./leadsPagination";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS } from "./clientesStyles";

export default function LeadsPageNav({
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  onPageSizeChange,
  loading = false,
  className,
}: {
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: LeadsPageSize) => void;
  loading?: boolean;
  /** Extra classes for the wrapper (the table uses it as the card footer). */
  className?: string;
}) {
  if (totalCount <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const effectivePage =
    totalCount > 0 ? Math.min(currentPage, totalPages) : currentPage;
  const from = (effectivePage - 1) * pageSize + 1;
  const to = Math.min(effectivePage * pageSize, totalCount);
  const pageItems = getVisiblePageItems(effectivePage, totalPages);
  const showPageNav = totalCount > pageSize && onPageChange != null;

  const roundButton = cn(
    "inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-full text-sm font-medium text-dash-ink transition-colors hover:bg-dash-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
    FOCUS_RING_CLASS,
  );

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[0.82rem] text-dash-muted",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="tabular-nums">
          {from}–{to} de {totalCount.toLocaleString("es-MX")}
        </p>
        {onPageSizeChange != null && (
          <label className="inline-flex items-center gap-2">
            <span className="sr-only sm:not-sr-only">Por página</span>
            <select
              value={pageSize}
              onChange={(event) =>
                onPageSizeChange(Number(event.target.value) as LeadsPageSize)
              }
              className={cn(
                "h-[34px] rounded-full border border-dash-line-strong bg-dash-surface pr-7 pl-3 text-sm text-dash-ink",
                FOCUS_RING_CLASS,
              )}
              aria-label="Clientes por página"
            >
              {LEADS_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {showPageNav && (
        <nav className="flex items-center gap-1" aria-label="Paginación de clientes">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, effectivePage - 1))}
            disabled={effectivePage <= 1 || loading}
            className={roundButton}
            aria-label="Página anterior"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          </button>
          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`e-${index}`}
                className="px-1 text-sm text-dash-muted"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                disabled={loading}
                aria-current={item === effectivePage ? "page" : undefined}
                className={cn(
                  roundButton,
                  "px-2 tabular-nums",
                  item === effectivePage &&
                    "bg-dash-ink text-dash-on-ink hover:bg-dash-ink",
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, effectivePage + 1))}
            disabled={effectivePage >= totalPages || loading}
            className={roundButton}
            aria-label="Página siguiente"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
