"use client";

import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";

export interface CalendarLayer {
  /** `activity` | `proposal` | `followup` | `native` o el id de un `GoogleCalendarSelection`. */
  key: string;
  label: string;
  /** Color hex de la capa (el de Google para calendarios; uno fijo para los de Kadesh). */
  color: string;
}

export interface CalendarLayerGroup {
  id: string;
  /** Encabezado del grupo (`Kadesh` o el correo de la cuenta de Google). */
  label: string;
  layers: CalendarLayer[];
}

interface CalendarLayersBarProps {
  groups: CalendarLayerGroup[];
  /** Claves de capas ocultas. Vacío = se ve todo. */
  hiddenKeys: Set<string>;
  onToggle: (key: string) => void;
  /** Muestra u oculta todas las capas de un grupo a la vez. */
  onToggleGroup: (groupId: string, show: boolean) => void;
}

/**
 * Brand v2 filter pill (Clientes style): visible layer = ink pill, hidden = bordered surface
 * pill with a hollow dot. A dot per layer carries its color (Kadesh tone or Google color).
 */
function LayerCheckbox({
  layer,
  checked,
  onToggle,
}: {
  layer: CalendarLayer;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={cn(
        "inline-flex h-9 max-w-full cursor-pointer select-none items-center gap-2 rounded-full border px-3.5 text-[0.8rem] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#a8561f] dark:has-[:focus-visible]:outline-[#ffa366]",
        checked
          ? "border-dash-ink bg-dash-ink text-dash-on-ink"
          : "border-dash-line-strong bg-dash-surface text-dash-muted hover:border-dash-ink hover:text-dash-ink",
      )}
    >
      <input type="checkbox" checked={checked} onChange={onToggle} className="sr-only" />
      <span
        aria-hidden
        className="size-2.5 shrink-0 rounded-full border-2"
        style={{ borderColor: layer.color, backgroundColor: checked ? layer.color : undefined }}
      />
      <span className="truncate">{layer.label}</span>
    </label>
  );
}

/**
 * Capas visibles del calendario. Sustituye a la leyenda y al filtro: cada tipo de Kadesh y cada
 * calendario de Google es una casilla independiente (marcada = sus eventos se ven).
 */
export default function CalendarLayersBar({
  groups,
  hiddenKeys,
  onToggle,
  onToggleGroup,
}: CalendarLayersBarProps) {
  return (
    <div
      data-tour="calendar-filters"
      className="min-w-0 flex-1 space-y-3 rounded-[20px] border border-dash-line bg-dash-surface p-3.5 sm:p-4"
    >
      {groups.map((group) => {
        const allShown = group.layers.every((l) => !hiddenKeys.has(l.key));
        return (
          <div key={group.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="flex min-w-0 shrink-0 items-center gap-2 sm:w-52">
              <span className={cn(META_CLASS, "max-w-full truncate")} title={group.label}>
                {group.label}
              </span>
              {group.layers.length > 1 ? (
                <button
                  type="button"
                  onClick={() => onToggleGroup(group.id, !allShown)}
                  className={cn(
                    "shrink-0 rounded-sm text-[0.72rem] font-medium text-dash-ink underline underline-offset-2 hover:text-dash-muted",
                    FOCUS_RING_CLASS,
                  )}
                >
                  {allShown ? "Ninguno" : "Todos"}
                </button>
              ) : null}
            </div>
            <div className="flex min-w-0 flex-1 flex-wrap gap-2">
              {group.layers.map((layer) => (
                <LayerCheckbox
                  key={layer.key}
                  layer={layer}
                  checked={!hiddenKeys.has(layer.key)}
                  onToggle={() => onToggle(layer.key)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
