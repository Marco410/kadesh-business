"use client";

import type { CSSProperties } from "react";
import { cn } from "kadesh/utils/cn";
import { useFitLeadMapStage } from "kadesh/components/profile/sales/obtener-clientes/useFitLeadMapStage";

const boneClass = "dash-shimmer rounded-md";

function Bone({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div className={cn(boneClass, className)} style={style} />;
}

/**
 * Esqueleto de Extracción (brand v2): el encabezado, la tarjeta del mapa con la isla de búsqueda,
 * los controles y el panel de categorías. Brillo neutro, sin naranja.
 */
export default function PanelMapSkeleton() {
  const setStage = useFitLeadMapStage();

  return (
    <div className="space-y-5 sm:space-y-6" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando mapa</span>

      <div aria-hidden>
        <div className="flex items-center gap-3 sm:gap-3.5">
          <Bone className="size-10 rounded-[13px] sm:size-12 sm:rounded-[15px]" />
          <Bone className="h-9 w-56 rounded-xl sm:h-11 sm:w-72" />
        </div>
        <Bone className="mt-3 h-3 w-52" />
      </div>

      <div
        ref={setStage}
        className="relative h-[calc(100dvh-12rem)] min-h-[44rem] pb-4 sm:min-h-[30rem] sm:pb-6"
        aria-hidden
      >
        <div className="relative h-full overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface-2 shadow-dash">
          <div className="pointer-events-none absolute top-1/2 left-1/2 flex size-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <span className="absolute size-32 rounded-full border-2 border-dashed border-dash-line-strong" />
            <span className="absolute size-16 rounded-full border border-dashed border-dash-line-strong" />
            <span className="size-3 rounded-full bg-dash-ink/70" />
          </div>

          <div className="absolute inset-x-0 top-0 z-10 px-2.5 pt-2.5 sm:px-4 sm:pt-4">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 rounded-[18px] border border-dash-line bg-dash-surface p-2 shadow-dash xl:flex-row xl:items-center">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex gap-1 rounded-full bg-dash-surface-2 p-1">
                  <Bone className="h-9 flex-1 rounded-full sm:w-32" />
                  <Bone className="h-9 flex-1 rounded-full sm:w-24" />
                </div>
                <div className="flex gap-1 rounded-full bg-dash-surface-2 p-1">
                  <Bone className="h-9 flex-1 rounded-full sm:w-24" />
                  <Bone className="h-9 flex-1 rounded-full sm:w-32" />
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                <Bone className="h-11 min-w-0 flex-1 rounded-full" />
                <div className="flex gap-2">
                  <Bone className="h-11 w-24 rounded-full" />
                  <Bone className="size-11 rounded-full" />
                  <Bone className="h-11 flex-1 rounded-full sm:w-40 sm:flex-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute right-3 bottom-28 z-10 flex flex-col items-center gap-2 sm:top-1/2 sm:right-4 sm:bottom-auto sm:-translate-y-1/2">
            <div className="flex h-[89px] w-11 flex-col rounded-full border border-dash-line bg-dash-surface shadow-dash" />
            <div className="size-11 rounded-full border border-dash-line bg-dash-surface shadow-dash" />
            <div className="size-11 rounded-full border border-dash-line bg-dash-surface shadow-dash" />
          </div>

          <div className="absolute bottom-3 left-3 z-10 w-[min(17.5rem,calc(100%-5rem))] overflow-hidden rounded-[18px] border border-dash-line bg-dash-surface shadow-dash sm:bottom-4 sm:left-4">
            <div className="flex items-center justify-between px-3.5 pt-3.5 pb-2">
              <Bone className="h-3 w-16" />
              <Bone className="h-3 w-14" />
            </div>
            <div className="space-y-1 px-2 pb-2">
              {[20, 16, 24].map((width) => (
                <div key={width} className="flex h-11 items-center gap-2.5 rounded-xl px-2">
                  <Bone className="size-2.5 shrink-0 rounded-full" />
                  <Bone className="h-3" style={{ width: `${width * 4}px` }} />
                  <Bone className="ml-auto h-3 w-5" />
                  <Bone className="h-6 w-11 shrink-0 rounded-full" />
                </div>
              ))}
            </div>
            <div className="grid h-11 grid-cols-2 border-t border-dash-line">
              <Bone className="m-auto h-3 w-16" />
              <Bone className="m-auto h-3 w-14" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
