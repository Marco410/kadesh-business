import { Section, TITLE_CLASS } from "kadesh/components/brand";
import { TESTIMONIALS } from "kadesh/components/home/testimonials";

/**
 * Real testimonials (brand v2), one under another: same data and title as the home's proof block,
 * without the home's SEO question. Only real testimonials with permission (`testimonials.ts`);
 * no photo, initials on ink.
 */
export default function TrialTestimonials() {
  return (
    <Section id="testimonios" tone="surface" ariaLabelledby="prueba-testimonios-title">
      <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
        <h2 id="prueba-testimonios-title" className={`${TITLE_CLASS} text-k-ink`}>
          Lo que cambia cuando dejas de armar listas a mano
        </h2>

        <div className="space-y-4">
          {TESTIMONIALS.map((item) => {
            const details = [item.role, item.city].filter(Boolean).join(" · ");
            return (
              <figure key={item.name} className="rounded-k-card border border-k-line bg-k-canvas p-6 sm:p-10">
                <blockquote className="font-k-display text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium leading-[1.3] tracking-[-0.02em] text-k-ink text-pretty">
                  «{item.quote}»
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-4">
                  <span
                    aria-hidden
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-k-ink font-k-display font-bold text-k-on-ink"
                  >
                    {item.initials}
                  </span>
                  <span>
                    <span className="block font-semibold text-k-ink">{item.name}</span>
                    {details ? <span className="block text-sm text-k-ink-muted">{details}</span> : null}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
