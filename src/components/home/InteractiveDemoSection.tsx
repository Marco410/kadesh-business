import { Accent, Section, SectionHeading } from "kadesh/components/brand";
import DemoPlayer from "kadesh/components/home/interactive-demo/DemoPlayer";

const STEPS = [
  "Elige ubicación en el mapa",
  "Selecciona categoría",
  "Define el radio de búsqueda",
  "Descarga leads a tu CRM",
] as const;

/**
 * How it works: the four steps (numbered, because the order matters) and the interactive demo
 * that walks them without creating an account. `DemoPlayer` is shared with /prueba; only its
 * frame changes here.
 */
export default function InteractiveDemoSection() {
  return (
    <Section id="demo" tone="surface" ariaLabelledby="demo-title">
      <SectionHeading
        id="demo-title"
        title={
          <>
            Tu primera lista en menos de un minuto, sin instalar <Accent>nada.</Accent>
          </>
        }
        question="¿Cuánto tarda extraer una lista de prospectos?"
        lead="Menos de un minuto. Eliges ubicación, categoría y radio; Kadesh extrae los negocios en tiempo real y los deja en el CRM. La demo de abajo recorre esos cuatro pasos sin crear una cuenta."
      />

      <ol className="mb-8 grid grid-cols-2 gap-x-3 gap-y-5 border-t border-k-line pt-6 lg:mb-10 lg:grid-cols-4">
        {STEPS.map((label, index) => (
          <li key={label} className="flex items-baseline gap-3">
            <span className="font-k-mono text-[0.78rem] tabular-nums text-k-accent-strong">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="font-k-display text-[1.02rem] font-semibold leading-snug tracking-[-0.015em] text-k-ink">
              {label}
            </span>
          </li>
        ))}
      </ol>

      <DemoPlayer />
    </Section>
  );
}
