"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { KanbanIcon, LeftToRightListDashIcon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { FOCUS_RING_CLASS } from "./clientesStyles";

export type LeadsView = "list" | "board";

export default function LeadsViewToggle({
  view,
  onChange,
}: {
  view: LeadsView;
  onChange: (view: LeadsView) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Forma de ver los clientes"
      data-tour="clientes-vista"
      className="inline-flex rounded-full bg-dash-surface-2 p-1"
    >
      <ViewButton
        active={view === "list"}
        label="Lista"
        icon={LeftToRightListDashIcon}
        onClick={() => onChange("list")}
      />
      <ViewButton
        active={view === "board"}
        label="Tablero"
        icon={KanbanIcon}
        onClick={() => onChange("board")}
      />
    </div>
  );
}

function ViewButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: typeof KanbanIcon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-[34px] items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors",
        active
          ? "bg-dash-surface text-dash-ink shadow-dash"
          : "text-dash-soft hover:text-dash-ink",
        FOCUS_RING_CLASS,
      )}
    >
      <HugeiconsIcon icon={icon} size={15} aria-hidden="true" />
      {label}
    </button>
  );
}
