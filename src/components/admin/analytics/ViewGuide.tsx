import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";

/* Brand v2: bordered surface with a teal info tile (Analítica's tone), no orange haze. */
const BOX_CLASS = "rounded-[20px] border border-dash-line bg-dash-surface text-sm leading-relaxed text-dash-soft";
const TITLE_CLASS = "flex items-center gap-2 font-k-display font-semibold tracking-[-0.01em] text-dash-ink";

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
      <details className={cn("group", BOX_CLASS)}>
        <summary
          className={cn(
            "flex cursor-pointer list-none items-center justify-between gap-2 rounded-[20px] px-4 py-2.5 [&::-webkit-details-marker]:hidden",
            FOCUS_RING_CLASS,
          )}
        >
          <span className={TITLE_CLASS}>
            <ToneIcon icon={InformationCircleIcon} tone="teal" size="card" />
            Cómo leer esta vista
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={16}
            className="shrink-0 text-dash-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="px-4 pb-4">{body}</div>
      </details>
    );
  }

  return (
    <div className={cn(BOX_CLASS, "px-4 py-3.5")}>
      <p className={TITLE_CLASS}>
        <ToneIcon icon={InformationCircleIcon} tone="teal" size="card" />
        Cómo leer esta vista
      </p>
      {body}
    </div>
  );
}
