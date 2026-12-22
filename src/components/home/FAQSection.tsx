import { FaqAccordion, Section, SectionHeading } from "kadesh/components/brand";
import { FAQ_ITEMS } from "kadesh/components/home/faq-items";

/** FAQ: same items as the FAQPage JSON-LD in HomeJsonLd (`faq-items.ts`), word for word. */
export default function FAQSection() {
  return (
    <Section id="faq" ariaLabelledby="faq-title">
      <SectionHeading
        id="faq-title"
        title="Preguntas frecuentes sobre extraer leads de Google Maps e INEGI"
        lead="Respuestas directas sobre legalidad, duplicados, CRM, Kadesh AI, precios y países donde Kadesh puede prospectar negocios B2B."
      />
      <FaqAccordion items={FAQ_ITEMS} idPrefix="home" />
    </Section>
  );
}
