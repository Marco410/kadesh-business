"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { AdminButton, adminInputClass } from "../ui";
import type { PosPlanFeature } from "./plans";

/** Renglones de lo que incluye un plan: editar el texto, subir, quitar y agregar. */
export default function PosFeatureListEditor({
  items,
  onChange,
  disabled,
}: {
  items: PosPlanFeature[];
  onChange: (items: PosPlanFeature[]) => void;
  disabled: boolean;
}) {
  const moveUp = (index: number) => {
    const next = [...items];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {items.map((item, index) => (
          <li key={item.key} className="flex items-center gap-1">
            <span aria-hidden className="w-6 shrink-0 font-k-mono text-[0.72rem] tabular-nums text-dash-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <input
              type="text"
              aria-label={`Renglón ${index + 1}`}
              value={item.name}
              disabled={disabled}
              maxLength={120}
              onChange={(event) =>
                onChange(items.map((other) => (other.key === item.key ? { ...other, name: event.target.value } : other)))
              }
              className={adminInputClass}
            />
            <AdminButton
              variant="ghost"
              size="icon"
              className="shrink-0"
              aria-label={`Subir el renglón ${index + 1}`}
              disabled={disabled || index === 0}
              onClick={() => moveUp(index)}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={18} />
            </AdminButton>
            <AdminButton
              variant="danger-ghost"
              size="icon"
              className="shrink-0"
              aria-label={`Quitar el renglón ${index + 1}`}
              disabled={disabled}
              onClick={() => onChange(items.filter((other) => other.key !== item.key))}
            >
              <HugeiconsIcon icon={Delete02Icon} size={18} />
            </AdminButton>
          </li>
        ))}
      </ul>
      <AdminButton
        variant="outline"
        size="sm"
        icon={Add01Icon}
        className="self-start"
        disabled={disabled}
        onClick={() => onChange([...items, { key: `pos_${crypto.randomUUID().slice(0, 8)}`, name: "", included: true }])}
      >
        Agregar renglón
      </AdminButton>
    </div>
  );
}
