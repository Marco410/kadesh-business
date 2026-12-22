"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  PIPELINE_STATUS,
  GOOGLE_PLACE_CATEGORIES,
  PLAN_FEATURE_KEYS,
} from "kadesh/constants/constans";
import { hasPlanFeature } from "./helpers/plan-features";
import { getCategoryLabel } from "./helpers/category";
import { useSubscription } from "./SubscriptionContext";
import { Autocomplete, type AutocompleteOption } from "kadesh/components/shared";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  FilterHorizontalIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { useIsClient } from "kadesh/utils/useIsClient";
import { cn } from "kadesh/utils/cn";
import FilterPill from "./FilterPill";
import { pipelineStatusLabel, pipelineStatusPillClass } from "./PipelineStatusDot";
import { FIELD_CLASS, FOCUS_RING_CLASS, META_CLASS } from "./clientesStyles";

const PIPELINE_VALUES = Object.values(PIPELINE_STATUS);

/** Valores exactos de `TechBusinessLead.source`. Un negocio puede existir como Google y como INEGI. */
const LEAD_SOURCE_FILTER_OPTIONS = [
  { value: "Google Maps", label: "Google Maps" },
  { value: "INEGI", label: "INEGI" },
] as const;

const labelClass = "mb-1.5 block text-xs font-medium text-dash-muted";

export interface VendedorOption {
  id: string;
  name: string;
  lastName: string | null;
}

interface FiltersLeadsSectionProps {
  selectedPipeline: string | null;
  onPipelineChange: (value: string | null) => void;
  selectedCategory: string | null;
  onCategoryChange: (value: string | null) => void;
  selectedSource: string | null;
  onSourceChange: (value: string | null) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cityQuery: string;
  onCityChange: (value: string) => void;
  stateQuery: string;
  onStateChange: (value: string) => void;
  countryQuery: string;
  onCountryChange: (value: string) => void;
  filterByVendedorId: string | null;
  onFilterByVendedorChange: (vendedorId: string | null) => void;
  vendedores?: VendedorOption[];
  isAdminCompany: boolean;
  /** Rendered at the right end of the toolbar (the Lista / Tablero toggle). */
  trailing?: ReactNode;
}

/**
 * Clientes toolbar (brand v2): search, filter pills with popovers (a "Filtros" sheet on
 * phones) and the pipeline chips row. Same controls and callbacks as the old filter card.
 */
export default function FiltersLeadsSection({
  selectedPipeline,
  onPipelineChange,
  selectedCategory,
  onCategoryChange,
  selectedSource,
  onSourceChange,
  searchQuery,
  onSearchChange,
  cityQuery,
  onCityChange,
  stateQuery,
  onStateChange,
  countryQuery,
  onCountryChange,
  filterByVendedorId,
  onFilterByVendedorChange,
  vendedores = [],
  isAdminCompany,
  trailing,
}: FiltersLeadsSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetTriggerRef = useRef<HTMLButtonElement>(null);
  const categoryAutocompleteOptions: AutocompleteOption[] =
    GOOGLE_PLACE_CATEGORIES.map((opt) => ({
      id: opt.value,
      label: opt.label,
    }));
  const vendedorFilterOptions: AutocompleteOption[] = [
    { id: "", label: "Todos los vendedores" },
    ...vendedores.map((v) => ({
      id: v.id,
      label: [v.name, v.lastName].filter(Boolean).join(" "),
    })),
    { id: "sin_asignar", label: "Sin asignar" },
  ];
  const { subscription } = useSubscription();
  const showVendedorFilter =
    vendedores.length > 0 &&
    hasPlanFeature(
      subscription?.planFeatures,
      PLAN_FEATURE_KEYS.ASSIGN_SALES_PERSON,
    ) &&
    isAdminCompany;

  const hasActiveFilters =
    selectedPipeline != null ||
    (selectedCategory != null && selectedCategory !== "") ||
    (selectedSource != null && selectedSource !== "") ||
    searchQuery.trim().length > 0 ||
    cityQuery.trim().length > 0 ||
    stateQuery.trim().length > 0 ||
    countryQuery.trim().length > 0 ||
    filterByVendedorId != null;

  const handleClearFilters = () => {
    onPipelineChange(null);
    onCategoryChange(null);
    onSourceChange(null);
    onSearchChange("");
    onCityChange("");
    onStateChange("");
    onCountryChange("");
    onFilterByVendedorChange(null);
  };

  // Active values shown on the pills.
  const categoryValue =
    selectedCategory != null && selectedCategory !== ""
      ? getCategoryLabel(selectedCategory)
      : null;
  const sourceValue =
    selectedSource != null && selectedSource !== "" ? selectedSource : null;
  const locationValue =
    [cityQuery, stateQuery, countryQuery]
      .map((v) => v.trim())
      .filter(Boolean)
      .join(" · ") || null;
  const vendedorValue = (() => {
    if (filterByVendedorId == null || filterByVendedorId === "") return null;
    if (filterByVendedorId === "sin_asignar") return "Sin asignar";
    const v = vendedores.find((item) => item.id === filterByVendedorId);
    return v ? [v.name, v.lastName].filter(Boolean).join(" ") : "Elegido";
  })();
  const sheetFilterCount = [
    showVendedorFilter ? vendedorValue : null,
    categoryValue,
    sourceValue,
    locationValue,
  ].filter(Boolean).length;

  const clearLocation = () => {
    onCityChange("");
    onStateChange("");
    onCountryChange("");
  };

  // The same controls go in the desktop popovers and in the phone sheet.
  const vendedorControl = (onDone: () => void) => (
    <Autocomplete
      id="filter-sales-person"
      label=""
      hideLabel
      value={filterByVendedorId ?? ""}
      options={vendedorFilterOptions}
      onChange={() => {
        // Solo reaccionamos a la selección
      }}
      onSelect={(option) => {
        if (!option.id) {
          onFilterByVendedorChange(null);
        } else {
          onFilterByVendedorChange(option.id);
        }
        // An empty label means the text was edited, not an option picked.
        if (option.label) onDone();
      }}
      placeholder="Todos los vendedores"
    />
  );

  const categoryControl = (onDone: () => void) => (
    <Autocomplete
      id="filter-category"
      label=""
      hideLabel
      value={selectedCategory ?? ""}
      options={categoryAutocompleteOptions}
      onChange={() => {
        // El componente gestiona internamente el texto de búsqueda
      }}
      onSelect={(option) => {
        onCategoryChange(option.id || null);
        if (option.label) onDone();
      }}
      placeholder="Todas las categorías"
    />
  );

  const sourceControl = (onDone: () => void) => (
    <select
      id="filter-source"
      value={selectedSource ?? ""}
      onChange={(e) => {
        onSourceChange(e.target.value || null);
        onDone();
      }}
      className={FIELD_CLASS}
      aria-label="Filtrar por fuente"
    >
      <option value="">Todas las fuentes</option>
      {LEAD_SOURCE_FILTER_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  const locationControl = () => (
    <div className="space-y-2.5">
      <div>
        <label htmlFor="filter-city" className={labelClass}>
          Ciudad
        </label>
        <input
          id="filter-city"
          type="search"
          value={cityQuery}
          onChange={(e) => onCityChange(e.target.value)}
          placeholder="Ciudad…"
          className={FIELD_CLASS}
          aria-label="Filtrar por ciudad"
        />
      </div>
      <div>
        <label htmlFor="filter-state" className={labelClass}>
          Estado
        </label>
        <input
          id="filter-state"
          type="search"
          value={stateQuery}
          onChange={(e) => onStateChange(e.target.value)}
          placeholder="Estado…"
          className={FIELD_CLASS}
          aria-label="Filtrar por estado"
        />
      </div>
      <div>
        <label htmlFor="filter-country" className={labelClass}>
          País
        </label>
        <input
          id="filter-country"
          type="search"
          value={countryQuery}
          onChange={(e) => onCountryChange(e.target.value)}
          placeholder="País…"
          className={FIELD_CLASS}
          aria-label="Filtrar por país"
        />
      </div>
    </div>
  );

  const openSheet = () => setSheetOpen(true);

  return (
    // `clientes-band` is the onboarding tour anchor for "Filtra tu lista" (registry.ts).
    <div className="clientes-band min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-[42px] min-w-0 flex-[1_1_260px] items-center gap-2 rounded-full border border-dash-line-strong bg-dash-surface px-3.5 text-dash-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#a8561f] dark:focus-within:outline-[#ffa366]">
          <HugeiconsIcon icon={Search01Icon} size={17} aria-hidden="true" className="shrink-0" />
          <input
            id="filter-business-name"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nombre…"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-dash-ink placeholder:text-dash-muted focus:outline-none"
            aria-label="Buscar por nombre de empresa"
          />
        </label>

        {showVendedorFilter && (
          <FilterPill
            name="vendedor"
            label="Vendedor"
            activeValue={vendedorValue}
            onClear={() => onFilterByVendedorChange(null)}
            onOpenOnPhone={openSheet}
          >
            {(close) => vendedorControl(close)}
          </FilterPill>
        )}
        <FilterPill
          name="category"
          label="Categoría"
          activeValue={categoryValue}
          onClear={() => onCategoryChange(null)}
          onOpenOnPhone={openSheet}
        >
          {(close) => categoryControl(close)}
        </FilterPill>
        <FilterPill
          name="source"
          label="Fuente"
          activeValue={sourceValue}
          onClear={() => onSourceChange(null)}
          onOpenOnPhone={openSheet}
        >
          {(close) => sourceControl(close)}
        </FilterPill>
        <FilterPill
          name="location"
          label="Ubicación"
          activeValue={locationValue}
          onClear={clearLocation}
          onOpenOnPhone={openSheet}
          wide
        >
          {() => locationControl()}
        </FilterPill>

        {/* Phones: one pill opens a sheet with every filter. */}
        <button
          ref={sheetTriggerRef}
          type="button"
          data-filter-pill="mobile"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          onClick={openSheet}
          className={cn(
            "inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium md:hidden",
            sheetFilterCount > 0
              ? "border-dash-ink bg-dash-ink text-dash-on-ink"
              : "border-dash-line-strong bg-dash-surface text-dash-ink",
            FOCUS_RING_CLASS,
          )}
        >
          <HugeiconsIcon icon={FilterHorizontalIcon} size={16} aria-hidden="true" />
          Filtros
          {sheetFilterCount > 0 ? (
            <span className="tabular-nums">· {sheetFilterCount}</span>
          ) : null}
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className={cn(
              "inline-flex h-[42px] shrink-0 items-center rounded-full px-3 text-sm font-medium text-dash-muted hover:text-dash-ink",
              FOCUS_RING_CLASS,
            )}
          >
            Limpiar filtros
          </button>
        )}

        {trailing ? <div className="ml-auto shrink-0">{trailing}</div> : null}
      </div>

      <div
        role="group"
        aria-label="Estado del pipeline"
        className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <PipelineChip
          active={selectedPipeline === null}
          onClick={() => onPipelineChange(null)}
        >
          Todos
        </PipelineChip>
        {PIPELINE_VALUES.map((status) => {
          const isSelected = selectedPipeline === status;
          return (
            <PipelineChip
              key={status}
              active={isSelected}
              tintClass={pipelineStatusPillClass(status)}
              onClick={() => onPipelineChange(isSelected ? null : status)}
            >
              {!isSelected ? (
                <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-current" />
              ) : null}
              {pipelineStatusLabel(status)}
            </PipelineChip>
          );
        })}
      </div>

      {sheetOpen ? (
        <FiltersSheet
          onClose={() => {
            setSheetOpen(false);
            sheetTriggerRef.current?.focus();
          }}
          onClearAll={hasActiveFilters ? handleClearFilters : undefined}
        >
          {showVendedorFilter && (
            <div>
              <p className={cn(META_CLASS, "mb-2")}>Vendedor</p>
              {vendedorControl(() => {})}
            </div>
          )}
          <div>
            <p className={cn(META_CLASS, "mb-2")}>Categoría</p>
            {categoryControl(() => {})}
          </div>
          <div>
            <p className={cn(META_CLASS, "mb-2")}>Fuente</p>
            {sourceControl(() => {})}
          </div>
          <div>
            <p className={cn(META_CLASS, "mb-2")}>Ubicación</p>
            {locationControl()}
          </div>
        </FiltersSheet>
      ) : null}
    </div>
  );
}

function PipelineChip({
  active,
  tintClass,
  onClick,
  children,
}: {
  active: boolean;
  /** Color layer: family tint when not selected (no border). Without it the chip is neutral («Todos»). */
  tintClass?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-[34px] shrink-0 items-center gap-[7px] rounded-full border px-[13px] text-[0.84rem] font-medium whitespace-nowrap transition-colors",
        active
          ? "border-dash-ink bg-dash-ink text-dash-on-ink"
          : tintClass
            ? cn(
                "border-transparent hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_40%,transparent)]",
                tintClass,
              )
            : "border-dash-line-strong bg-transparent text-dash-soft hover:bg-dash-hover hover:text-dash-ink",
        FOCUS_RING_CLASS,
      )}
    >
      {children}
    </button>
  );
}

/** Phone bottom sheet with every filter. `aria-modal` also locks the page scroll (BodyScrollLock). */
function FiltersSheet({
  onClose,
  onClearAll,
  children,
}: {
  onClose: () => void;
  onClearAll?: () => void;
  children: ReactNode;
}) {
  const isClient = useIsClient();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!isClient) return null;
  return createPortal(
    <div className="font-dash fixed inset-0 z-[70] flex items-end md:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clientes-filters-title"
        className="relative flex max-h-[85dvh] w-full flex-col rounded-t-[24px] border-t border-dash-line bg-dash-surface text-dash-ink shadow-dash-lift"
      >
        <div className="flex items-center justify-between gap-3 border-b border-dash-line px-4 py-3">
          <h3
            id="clientes-filters-title"
            className="font-k-display text-lg font-bold tracking-[-0.02em]"
          >
            Filtros
          </h3>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar filtros"
            className={cn(
              "inline-grid size-10 place-items-center rounded-full border border-dash-line-strong",
              FOCUS_RING_CLASS,
            )}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">{children}</div>
        <div className="flex items-center gap-2 border-t border-dash-line px-4 py-3">
          {onClearAll ? (
            <button
              type="button"
              onClick={onClearAll}
              className={cn(
                "h-11 rounded-full px-4 text-sm font-medium text-dash-muted hover:text-dash-ink",
                FOCUS_RING_CLASS,
              )}
            >
              Limpiar filtros
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "ml-auto h-11 rounded-full bg-dash-ink px-6 font-k-display font-semibold text-dash-on-ink",
              FOCUS_RING_CLASS,
            )}
          >
            Listo
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
