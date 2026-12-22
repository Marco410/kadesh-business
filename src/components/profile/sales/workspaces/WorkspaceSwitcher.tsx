"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  FolderIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/workspaces/workspaceStyles";
import {
  SAAS_WORKSPACES_QUERY,
  type SaasWorkspacesResponse,
} from "kadesh/components/profile/sales/workspaces/queries";
import { useWorkspaceContext } from "kadesh/components/profile/sales/workspaces/WorkspaceContext";
export interface WorkspaceSwitcherProps {
  enabled: boolean;
  onRequestCreate?: () => void;
  className?: string;
}

export default function WorkspaceSwitcher({
  enabled,
  onRequestCreate,
  className = "",
}: WorkspaceSwitcherProps) {
  const canCreateWorkspace = Boolean(onRequestCreate);

  const { currentWorkspaceId, setCurrentWorkspaceId } = useWorkspaceContext();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const { data, loading, refetch } = useQuery<SaasWorkspacesResponse>(
    SAAS_WORKSPACES_QUERY,
    { skip: !enabled, fetchPolicy: "cache-and-network" }
  );

  const workspaces = [...(data?.saasWorkspaces ?? [])].sort((a, b) =>
    a.name.localeCompare(b.name, "es", { sensitivity: "base" })
  );

  const selectedLabel =
    currentWorkspaceId == null
      ? "General · Todos los registros"
      : workspaces.find((w) => w.id === currentWorkspaceId)?.name ??
        "Espacio de trabajo";

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (!enabled) return null;

  const optionClass = (selected: boolean) =>
    `flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${FOCUS_RING_CLASS} ${
      selected ? "bg-dash-surface-2 font-semibold text-dash-ink" : "text-dash-ink hover:bg-dash-hover"
    }`;

  const selectedMark = (selected: boolean) => (
    <span
      aria-hidden="true"
      className={`grid size-5 shrink-0 place-items-center rounded-full ${
        selected ? "bg-dash-ink text-dash-on-ink" : "border border-dash-line-strong"
      }`}
    >
      {selected ? <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.4} /> : null}
    </span>
  );

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-11 w-full min-w-0 items-center justify-between gap-3 rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface pr-3 pl-1.5 text-left text-sm font-semibold text-dash-ink transition-colors hover:border-dash-ink sm:w-auto sm:min-w-[240px] sm:max-w-md ${FOCUS_RING_CLASS}`}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tint-gray text-tint-gray-fg">
            <HugeiconsIcon icon={FolderIcon} size={16} strokeWidth={1.8} />
          </span>
          <span className="truncate">
            {loading && !data ? "Cargando espacios…" : selectedLabel}
          </span>
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={18}
          className={`shrink-0 text-dash-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 right-0 z-50 mt-2 w-full max-w-md rounded-2xl border border-dash-line bg-dash-surface p-1.5 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.35)] sm:right-auto sm:min-w-[300px]"
          role="listbox"
        >
          <button
            type="button"
            role="option"
            aria-selected={currentWorkspaceId == null}
            onClick={() => {
              setCurrentWorkspaceId(null);
              setOpen(false);
            }}
            className={optionClass(currentWorkspaceId == null)}
          >
            {selectedMark(currentWorkspaceId == null)}
            General · Todos los registros
          </button>
          <div className="mx-2 my-1 h-px bg-dash-line" />
          {workspaces.map((w) => (
            <button
              key={w.id}
              type="button"
              role="option"
              aria-selected={currentWorkspaceId === w.id}
              onClick={() => {
                setCurrentWorkspaceId(w.id);
                setOpen(false);
              }}
              className={optionClass(currentWorkspaceId === w.id)}
            >
              {selectedMark(currentWorkspaceId === w.id)}
              <span className="min-w-0 truncate">{w.name}</span>
            </button>
          ))}
          {workspaces.length === 0 && !loading && (
            <p className="px-3 py-3 text-xs text-dash-muted">
              {canCreateWorkspace ? (
                <>
                  Aún no tienes espacios. Crea uno para organizar tareas, actividades, seguimientos y
                  propuestas.
                </>
              ) : (
                <>
                  Aún no hay espacios de trabajo. Un administrador o Gerencia puede crearlos para
                  organizar tareas, actividades, seguimientos y propuestas.
                </>
              )}
            </p>
          )}

          {canCreateWorkspace && (
            <>
              <div className="mx-2 my-1 h-px bg-dash-line" />
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void refetch();
                  onRequestCreate?.();
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-dash-ink hover:bg-dash-hover ${FOCUS_RING_CLASS}`}
              >
                <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-dash-ink text-dash-on-ink">
                  <HugeiconsIcon icon={Add01Icon} size={12} strokeWidth={2.4} />
                </span>
                Crear nuevo espacio
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
