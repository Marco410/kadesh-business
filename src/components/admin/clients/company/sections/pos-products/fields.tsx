"use client";

import { useId, type ReactNode } from "react";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { InfoTip } from "../../../../ui";

/** Label, optional help and control. The help is outside the label: it is a button of its own. */
export function FormField({ label, help, children }: { label: string; help?: ReactNode; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex min-h-5 items-center gap-1.5">
        <label htmlFor={id} className="text-[13px] font-semibold text-dash-soft">
          {label}
        </label>
        {help ? <InfoTip label={`Qué es: ${label}`}>{help}</InfoTip> : null}
      </div>
      {children(id)}
    </div>
  );
}

export function SwitchField({ label, ariaLabel, help, checked, onChange }: { label: string; ariaLabel?: string; help?: ReactNode; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? label}
        onClick={() => onChange(!checked)}
        className={cn("relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors", FOCUS_RING_CLASS, checked ? "bg-dash-ink" : "bg-dash-line-strong")}
      >
        <span aria-hidden className={cn("pointer-events-none absolute left-0.5 top-0.5 size-6 rounded-full bg-dash-surface shadow transition-transform", checked && "translate-x-5")} />
      </button>
      <label htmlFor={id} className="cursor-pointer text-sm text-dash-ink">
        {label}
      </label>
      {help ? <InfoTip label={`Qué es: ${label}`}>{help}</InfoTip> : null}
    </div>
  );
}
