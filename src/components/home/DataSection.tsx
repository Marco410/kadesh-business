import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  KanbanIcon,
  Search01Icon,
  Shield01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Accent, BentoGrid, BentoTile, Section, SectionHeading, TILE_TITLE_CLASS } from "kadesh/components/brand";
import { HOME_SHOTS } from "kadesh/components/home/images";

const DATA_POINTS = [
  { label: "Teléfono", description: "Listo para llamar o enviar WhatsApp." },
  { label: "Rating y reseñas", description: "Valoración real de Google para priorizar." },
  { label: "Ubicación exacta", description: "Dirección y ciudad; en Google Maps, enlace al mapa." },
  { label: "Giro", description: "Restaurantes, clínicas, abogados y más." },
] as const;

const DEDUPE_FLOW = [
  { icon: Search01Icon, label: "Buscar negocios" },
  { icon: Tick02Icon, label: "Detectar duplicados automáticamente" },
  { icon: Add01Icon, label: "Agregar solo nuevos leads a tu cuenta" },
] as const;

/**
 * Data, no duplicates and why Kadesh, in one bento (merged from RealDataSection,
 * UniqueLeadsSection and WhyKadeshSection). Same facts; the "save time and money" card left
 * because the cost band already says it with the number.
 */
export default function DataSection() {
  const shot = HOME_SHOTS.leadDetail;

  return (
    <Section id="datos-reales" tone="surface" ariaLabelledby="datos-reales-title">
      <SectionHeading
        id="datos-reales-title"
        title={
          <>
            Datos reales. Nunca pagas dos veces por el mismo <Accent>negocio.</Accent>
          </>
        }
        question="¿Qué datos incluye cada lead?"
        lead="En Google Maps cada negocio incluye teléfono, dirección, categoría, rating y reseñas. En INEGI obtienes nombre, teléfono, dirección y categoría de establecimientos en México. Todo llega al CRM listo para llamar o enviar WhatsApp."
      />

      <BentoGrid>
        <BentoTile tone="canvas" padded={false} className="flex flex-col md:col-span-4 md:row-span-2">
          <div className="p-6 pb-0">
            <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>Teléfono, dirección, reseñas y giro, listos para llamar</h3>
            <p className="mt-2 max-w-[52ch] leading-relaxed text-k-ink-body">
              Kadesh no es solo un extractor: genera listas de prospectos reales en minutos y las gestiona
              en un CRM. Un flujo cubre búsqueda, contacto y cierre.
            </p>
          </div>
          <div className="ml-6 mt-6 flex-1 overflow-hidden rounded-tl-[14px] border-l border-t border-k-line">
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(min-width: 768px) 48rem, 90vw"
              className="block h-full w-full object-cover object-left-top"
            />
          </div>
        </BentoTile>

        <BentoTile id="leads-unicos" tone="ink" className="flex flex-col md:col-span-2 md:row-span-2">
          <h3 className={TILE_TITLE_CLASS}>Sin duplicados</h3>
          <p className="mt-2 leading-relaxed opacity-75">
            <strong className="font-semibold opacity-100">¿Kadesh agrega el mismo negocio dos veces?</strong> No.
            Antes de guardarlo revisa si ya está en tu cuenta: si existe, no se vuelve a agregar ni consume
            tu cuota mensual.
          </p>
          <ol className="mt-6 space-y-2 md:mt-auto">
            {DEDUPE_FLOW.map((step) => (
              <li
                key={step.label}
                className="flex items-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--k-on-ink)_9%,transparent)] px-3.5 py-3 text-[0.95rem] font-medium"
              >
                <span aria-hidden className="grid size-7.5 shrink-0 place-items-center rounded-full bg-k-accent text-[#141414]">
                  <HugeiconsIcon icon={step.icon} size={14} strokeWidth={2.2} />
                </span>
                {step.label}
              </li>
            ))}
          </ol>
        </BentoTile>

        <BentoTile tone="canvas" className="md:col-span-3 md:row-span-2">
          <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>Lo que trae cada prospecto</h3>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            {DATA_POINTS.map((point) => (
              <div key={point.label}>
                <dt className="font-k-display font-semibold text-k-ink">{point.label}</dt>
                <dd className="mt-0.5 text-[0.88rem] leading-snug text-k-ink-muted">{point.description}</dd>
              </div>
            ))}
          </dl>
        </BentoTile>

        <BentoTile id="por-que-kadesh" tone="tile" className="md:col-span-3">
          <div className="flex items-start gap-4">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-k-surface text-k-ink">
              <HugeiconsIcon icon={Shield01Icon} size={20} />
            </span>
            <div>
              <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>Datos públicos y legales</h3>
              <p className="mt-1.5 leading-relaxed text-k-ink-body">
                Información pública de Google Maps e INEGI para prospección B2B legítima. Sin bots y sin
                riesgo para tu cuenta personal.
              </p>
            </div>
          </div>
        </BentoTile>

        <BentoTile tone="tile" className="md:col-span-3">
          <div className="flex items-start gap-4">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-k-surface text-k-ink">
              <HugeiconsIcon icon={KanbanIcon} size={20} />
            </span>
            <div>
              <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>CRM de punta a punta</h3>
              <p className="mt-1.5 leading-relaxed text-k-ink-body">
                Desde el primer lead hasta el cierre: pipeline, calendario, cotizaciones, vendedores y
                seguimiento en un solo lugar.
              </p>
            </div>
          </div>
        </BentoTile>
      </BentoGrid>
    </Section>
  );
}
