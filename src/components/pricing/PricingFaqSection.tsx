import { FaqAccordion, Section, SectionHeading } from "kadesh/components/brand";
import { PRICING_FAQ_ITEMS } from "./constants";

/** Pricing FAQ: same items as the FAQPage JSON-LD in `buildPreciosStructuredData`, word for word. */
export default function PricingFaqSection() {
  return (
    <Section id="preguntas-precios" ariaLabelledby="pricing-faq-heading">
      <SectionHeading
        id="pricing-faq-heading"
        title="Preguntas sobre planes y precios"
        lead="Respuestas claras para equipos de ventas, agencias y consultores que evalúan KADESH en México."
      />
      <FaqAccordion items={PRICING_FAQ_ITEMS} idPrefix="pricing" />
    </Section>
  );
}
