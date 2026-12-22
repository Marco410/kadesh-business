import { HEALTH_COMPONENTS } from "../constants";
import { ArrowDown01Icon, HeartCheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { surfaceClass } from "../ui";

/** Explicación de la salud y sus señales (misma regla que `utils/analytics/health.ts` del back). */
export default function HowHealthWorks() {
  return (
    <details className={`${surfaceClass} group p-4 sm:p-5`}>
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg text-sm [&::-webkit-details-marker]:hidden ${FOCUS_RING_CLASS}`}
      >
        <span className="flex items-center gap-2 font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
          <ToneIcon icon={HeartCheckIcon} tone="teal" size="card" />
          ¿Cómo se calcula la salud?
          <span className="font-normal text-dash-faint group-open:hidden">(ver)</span>
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={16}
          className="shrink-0 text-dash-muted transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="mt-3 flex flex-col gap-3 text-sm text-dash-muted">
        <p>
          Suma de 5 partes con lo que hizo la empresa en las últimas 4 semanas. Las metas se
          ajustan a su antigüedad: una empresa de 5 días no puede tener 16 días activos.
        </p>
        <ul className="flex flex-col gap-1.5">
          {HEALTH_COMPONENTS.map((part) => (
            <li key={part.key} className="flex items-baseline justify-between gap-3">
              <span>
                <strong className="text-dash-ink">{part.label}</strong> · {part.hint}
              </span>
              <span className="shrink-0 tabular-nums">hasta {part.max}</span>
            </li>
          ))}
        </ul>
        <p>
          Si casi todo su uso fue hace más de 2 semanas, Constancia, Uso y Tiempo valen menos (hasta
          la mitad): una empresa que dejó de entrar no sale &quot;sana&quot; por lo que hizo antes.
        </p>
        <p>
          70 o más es <strong className="text-tint-green-fg">sana</strong>, de 40 a 69{" "}
          <strong className="text-tint-amber-fg">por observar</strong> y menos de 40{" "}
          <strong className="text-tint-red-fg">en riesgo</strong>. Si más de 30% de sus extracciones fallan, resta 5.
        </p>
        <p>
          <strong className="text-tint-red-fg">Riesgo de baja</strong>: pago vencido,
          nadie ha entrado (después de sus primeros 3 días), nadie entra hace 14 días o más, su uso
          cayó 40% o más contra las 2 semanas anteriores, o salud baja con más de 3 semanas de
          antigüedad.
        </p>
        <p>
          <strong className="text-tint-green-fg">Oportunidad de venta</strong>:
          se quedó sin créditos antes del día 20, vio módulos de otro plan o pidió mejorar 2 veces o
          más, o está en prueba con salud de 60 o más.
        </p>
      </div>
    </details>
  );
}
