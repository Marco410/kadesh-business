import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

/**
 * Instrucciones al inicio de cada vista de Analítica: qué mide y cómo leerla. Recuerda que cada
 * número tiene su ayuda (ⓘ).
 *
 * `collapsible`: para vistas que se abren a diario (el Resumen de Kadesh Pet). Queda en una sola
 * línea cerrada y se abre al tocarla; quien ya sabe leer la vista no paga el espacio cada vez.
 */
export default function ViewGuide({
  children,
  note,
  collapsible = false,
}: {
  children: ReactNode;
  note?: ReactNode;
  collapsible?: boolean;
}) {
  const body = (
    <>
      <div className="mt-1">{children}</div>
      <p className="mt-1 text-xs text-dash-muted">
        {note ? <>{note} </> : null}Toca el ícono ⓘ de cada número para saber qué es.
      </p>
    </>
  );

  if (collapsible) {
    return (
      <details className="group rounded-xl border border-orange-200 bg-orange-50 text-sm text-dash-soft dark:border-orange-900/60 dark:bg-orange-500/10">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 py-2 font-semibold text-dash-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 [&::-webkit-details-marker]:hidden">
          Cómo leer esta vista
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={16}
            className="shrink-0 text-dash-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="px-3 pb-3">{body}</div>
      </details>
    );
  }

  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-dash-soft dark:border-orange-900/60 dark:bg-orange-500/10">
      <p className="font-semibold text-dash-ink">Cómo leer esta vista</p>
      {body}
    </div>
  );
}
