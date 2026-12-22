"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Cancel01Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";

/** Focus ring for controls sitting on the ink bar: the outline takes the on-ink color. */
const ON_INK_FOCUS_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-on-ink";
import type { VendedorOption } from "./FiltersLeadsSection";

function vendedorLabel(v: VendedorOption): string {
  return [v.name, v.lastName].filter(Boolean).join(" ").trim() || "Sin nombre";
}

function VendedorInitials({ name, lastName }: { name: string; lastName: string | null }) {
  const label = `${name?.trim()?.[0] ?? ""}${lastName?.trim()?.[0] ?? ""}`.toUpperCase() || "?";
  return (
    <span
      className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-dash-surface-2 text-[10px] font-bold text-dash-ink"
      aria-hidden="true"
    >
      {label}
    </span>
  );
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

interface VendedorPickerProps {
  vendedores: VendedorOption[];
  value: string | null;
  onChange: (vendedorId: string | null) => void;
  disabled?: boolean;
}

function VendedorPicker({
  vendedores,
  value,
  onChange,
  disabled = false,
}: VendedorPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = vendedores.find((v) => v.id === value) ?? null;

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return vendedores;
    return vendedores.filter((v) => normalizeSearch(vendedorLabel(v)).includes(q));
  }, [vendedores, query]);

  useApplyOnKeyChange(open, () => {
    if (!open) setQuery("");
  });

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Elegir vendedor para asignar"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-9 max-w-[13rem] items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--dash-on-ink)_12%,transparent)] px-3.5 text-sm font-medium text-dash-on-ink hover:bg-[color-mix(in_srgb,var(--dash-on-ink)_18%,transparent)] disabled:cursor-not-allowed disabled:opacity-50",
          ON_INK_FOCUS_CLASS,
        )}
      >
        <span className="truncate">
          {selected ? vendedorLabel(selected) : "Asignar a…"}
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={15}
          aria-hidden="true"
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="clientes-pop-in absolute top-full right-0 z-30 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-dash-line bg-dash-surface text-dash-ink shadow-dash">
          <div className="relative border-b border-dash-line p-2">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dash-muted">
              <HugeiconsIcon icon={Search01Icon} size={16} />
            </span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre…"
              className="w-full rounded-md border-0 bg-transparent pl-8 pr-2 py-1.5 text-sm text-dash-ink placeholder:text-dash-faint focus:outline-none"
              aria-label="Buscar vendedor"
            />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-sm text-dash-muted">
                No hay vendedores que coincidan.
              </li>
            ) : (
              filtered.map((v) => {
                const isSelected = v.id === value;
                return (
                  <li key={v.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(v.id);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-dash-ink hover:bg-dash-hover ${
                        isSelected ? "font-semibold" : ""
                      }`}
                    >
                      <VendedorInitials name={v.name} lastName={v.lastName} />
                      <span className="min-w-0 flex-1 truncate">{vendedorLabel(v)}</span>
                      {isSelected ? (
                        <HugeiconsIcon icon={Tick02Icon} size={15} aria-hidden="true" className="shrink-0" />
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

interface AssignLeadsBarProps {
  vendedores: VendedorOption[];
  assignToVendedorId: string | null;
  onAssignToVendedorChange: (vendedorId: string | null) => void;
  selectedLeadCount: number;
  onAssign: () => void;
  isAssigning: boolean;
  onCancelAssign: () => void;
}

export default function AssignLeadsBar({
  vendedores,
  assignToVendedorId,
  onAssignToVendedorChange,
  selectedLeadCount,
  onAssign,
  isAssigning,
  onCancelAssign,
}: AssignLeadsBarProps) {
  const selectedVendedor = vendedores.find((v) => v.id === assignToVendedorId);
  const hasSelection = selectedLeadCount > 0;
  const canSubmit = hasSelection && assignToVendedorId != null && !isAssigning;

  // Contextual: the bar only exists while something is selected (the checkboxes are the entry point).
  if (!hasSelection) return null;

  return (
    <div
      role="region"
      aria-label="Clientes seleccionados"
      className="flex flex-wrap items-center gap-2 rounded-2xl bg-dash-ink py-2 pr-2 pl-4 text-dash-on-ink sm:rounded-full"
    >
      <p className="font-k-display text-sm font-semibold tabular-nums sm:text-[0.95rem]">
        {selectedLeadCount}{" "}
        {selectedLeadCount === 1 ? "seleccionado" : "seleccionados"}
      </p>
      <span className="flex-1" />
      <div className="flex items-center gap-1.5">
        <VendedorPicker
          vendedores={vendedores}
          value={assignToVendedorId}
          onChange={onAssignToVendedorChange}
          disabled={isAssigning}
        />
        <button
          type="button"
          onClick={onAssign}
          disabled={!canSubmit}
          className={cn(
            "inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#f7945e] px-4 font-k-display text-sm font-semibold text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45",
            ON_INK_FOCUS_CLASS,
          )}
        >
          {isAssigning
            ? "Asignando…"
            : selectedVendedor
              ? `Asignar${hasSelection ? ` ${selectedLeadCount}` : ""}`
              : "Asignar"}
        </button>
        <button
          type="button"
          onClick={onCancelAssign}
          disabled={isAssigning}
          aria-label="Quitar selección"
          title="Quitar selección"
          className={cn(
            "inline-grid size-9 shrink-0 place-items-center rounded-full hover:bg-[color-mix(in_srgb,var(--dash-on-ink)_12%,transparent)] disabled:opacity-50",
            ON_INK_FOCUS_CLASS,
          )}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
