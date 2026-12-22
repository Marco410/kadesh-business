import { Accent, BrandScope, Container, PillButton, Section, TILE_TITLE_CLASS, TITLE_CLASS } from "kadesh/components/brand";
import { BrandNavigation, Footer } from "kadesh/components/layout";
import { LandingPricingSection } from "kadesh/components/home";
import { Routes } from "kadesh/core/routes";
import { buildPreciosStructuredData } from "./constants";
import PricingFaqSection from "./PricingFaqSection";

const VALUE_PROPS = [
  {
    title: "Leads reales desde Google Maps",
    description:
      "Cada plan incluye cuota mensual para descubrir negocios con teléfono, categoría y ubicación verificables en tiempo real.",
  },
  {
    title: "CRM integrado",
    description:
      "Gestiona pipeline, actividades y seguimiento sin exportar a otra herramienta. Escala de la prueba Gratis a Agencia según tu equipo.",
  },
  {
    title: "Precios en MXN, sin sorpresas",
    description:
      "Facturación mensual o anual en pesos mexicanos. Ideal para empresas y agencias que prospectan en México.",
  },
] as const;

/**
 * /precios on brand v2: plans first (the H1 lives in `LandingPricingSection variant="page"`),
 * then what every plan includes, the FAQ and the closing band. Server Component: only the plans
 * and the FAQ accordion are client code.
 */
export default function PreciosPage() {
  return (
    <BrandScope product="negocios">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildPreciosStructuredData()),
        }}
      />
      <BrandNavigation />

      <main className="min-h-screen">
        <LandingPricingSection variant="page" />

        {/* What every plan includes: ruled rows, not three identical cards. */}
        <Section tone="surface" ariaLabelledby="pricing-value-heading">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
            <h2 id="pricing-value-heading" className={`${TITLE_CLASS} text-k-ink`}>
              Qué incluye cada plan de KADESH
            </h2>
            <ul className="border-t border-k-line">
              {VALUE_PROPS.map((item) => (
                <li
                  key={item.title}
                  className="grid gap-2 border-b border-k-line py-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-8"
                >
                  <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>{item.title}</h3>
                  <p className="max-w-[56ch] leading-relaxed text-k-ink-body">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <PricingFaqSection />

        <section aria-labelledby="pricing-cta-heading" className="pb-18 pt-6 lg:pb-30 lg:pt-10">
          <Container>
            <div className="relative isolate overflow-hidden rounded-k-stage bg-[#141414] px-5.5 py-12 text-[#f4f2ef] sm:px-10 lg:px-16 lg:py-18">
              <div
                aria-hidden
                className="absolute -right-1/4 -top-1/3 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
              />
              <h2 id="pricing-cta-heading" className={`${TITLE_CLASS} max-w-[20ch] text-white`}>
                ¿Listo para llenar tu embudo con leads <Accent onDark>reales?</Accent>
              </h2>
              <p className="mt-5 max-w-[52ch] text-lg leading-[1.6] text-[#cfccc8]">
                Crea tu cuenta gratis, prueba la extracción desde Google Maps y elige el plan que coincida con tu
                volumen de prospección.
              </p>
              <div className="mt-9 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <PillButton href={Routes.auth.register} variant="light" fullWidthOnPhone>
                  Empezar gratis
                </PillButton>
                <PillButton href={Routes.conocenos} variant="ghost-on-dark" arrow={false} fullWidthOnPhone>
                  Conocer KADESH
                </PillButton>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </BrandScope>
  );
}
