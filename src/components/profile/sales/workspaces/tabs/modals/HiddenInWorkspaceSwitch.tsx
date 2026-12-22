"use client";

import { useId } from "react";

export interface HiddenInWorkspaceSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

export default function HiddenInWorkspaceSwitch({
  checked,
  onCheckedChange,
  disabled = false,
}: HiddenInWorkspaceSwitchProps) {
  const labelId = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-dash-line bg-dash-surface-2 px-4 py-3">
      <div className="min-w-0 pr-2">
        <p id={labelId} className="text-sm font-medium text-dash-ink">
          Ocultar en este espacio
        </p>
        <p className="mt-0.5 text-xs text-dash-muted">
          El registro no se muestra en el tablero de este workspace; sigue visible en
          el lead y en vista general.
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-labelledby={labelId}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366] disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-dash-ink" : "bg-dash-line-strong"
        }`}
      >
        <span
          aria-hidden
          className={`pointer-events-none absolute top-0.5 left-0.5 inline-block h-6 w-6 rounded-full bg-dash-surface shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
