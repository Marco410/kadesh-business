import { KADESH_URIM_AI_NAME } from "kadesh/components/profile/ai/constants";
import AiDigestCard from "kadesh/components/home/AiDigestCard";
import { Container, LEAD_CLASS, PillButton, TITLE_CLASS } from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

const FLOW = [
  {
    title: "Cuéntale qué vendes",
    detail: "Oferta, cliente ideal, ticket y cómo cierras. Con lo que capturas en el perfil, ya sabe de tu empresa.",
  },
  {
    title: "Revisa el pipeline",
    detail: "Cotizaciones sin respuesta, clientes sin primer contacto, seguimientos vencidos y leads que se enfriaron.",
  },
  {
    title: "Tres siguientes pasos",
    detail: "Cada día te dice a quién contactar, qué cotización empujar y qué seguimiento no puede esperar.",
  },
] as const;

/**
 * Kadesh AI keeps its own violet–blue (`--ai-urim-*`), the one place on the page where the
 * Negocios orange steps aside; the block shape, type and CTA are brand v2.
 * Copy aligned with src/components/profile/ai/README.md (no providers, no jargon).
 */
export default function KadeshAiSection() {
  return (
    <section id="kadesh-ai" aria-labelledby="kadesh-ai-heading" className="scroll-mt-24 py-6 lg:py-10">
      <Container>
        <div className="relative isolate overflow-hidden rounded-k-stage bg-[#f3eefc] px-5.5 py-12 dark:bg-[#120f1c] sm:px-10 lg:px-16 lg:py-18">
          <div
            aria-hidden
            className="absolute -left-24 top-0 -z-10 size-96 rounded-full opacity-60 blur-3xl"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--ai-urim-purple) 45%, transparent), transparent 70%)" }}
          />
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
            <div>
              <h2 id="kadesh-ai-heading" className={`${TITLE_CLASS} text-k-ink`}>
                {KADESH_URIM_AI_NAME} te dice cada mañana a quién llamar primero
              </h2>
              <p className={`${LEAD_CLASS} mt-5`}>
                <strong className="font-semibold text-k-ink">¿Cómo funciona {KADESH_URIM_AI_NAME}?</strong>{" "}
                Ya conoce tu negocio —qué vendes, a quién y cómo cierras— y revisa tu CRM cada día. Te
                propone tres siguientes pasos: a quién contactar, qué cotización empujar y qué seguimiento
                no puede esperar. No es un chat genérico: trabaja con tu pipeline.
              </p>

              <ol className="mt-8 space-y-5">
                {FLOW.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#6d28d9] font-k-display text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-k-display text-[1.05rem] font-semibold tracking-[-0.015em] text-k-ink">{step.title}</p>
                      <p className="mt-1 text-[0.95rem] leading-relaxed text-k-ink-body">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <PillButton href={TRIAL_CTA_HREF} variant="ink" fullWidthOnPhone className="mt-9">
                {TRIAL_CTA_LABEL}
              </PillButton>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-k-ink-muted">
                El administrador lo configura en el panel; el equipo ve el resumen del día en Inicio. Está
                en todos los planes: usa los créditos de tu cuota o conecta tu propia API key.
              </p>
            </div>

            <AiDigestCard />
          </div>
        </div>
      </Container>
    </section>
  );
}
