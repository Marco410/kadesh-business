"use client";

import { SubscriptionProvider } from "kadesh/components/profile/sales/SubscriptionContext";
import PlansSection from "kadesh/components/profile/sales/planes/PlansSection";
import { Accent, Container, DISPLAY_CLASS, LEAD_CLASS, Section, SectionHeading } from "kadesh/components/brand";

export interface LandingPricingSectionProps {
  /** `landing` = section on the home (#precios, brand v2); `page` = the /precios page (H1 there). */
  variant?: "landing" | "page";
}

export default function LandingPricingSection({ variant = "landing" }: LandingPricingSectionProps) {
  if (variant === "page") {
    // The /precios page: same plans as the home, under the page's one H1 (brand v2).
    return (
      <section id="comparar-planes" aria-labelledby="comparar-planes-heading" className="scroll-mt-28 pb-18 pt-28 lg:pb-30 lg:pt-36">
        <Container>
          <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12">
            <h1 id="comparar-planes-heading" className={`${DISPLAY_CLASS} text-k-ink`}>
              Planes y <Accent>precios</Accent> de KADESH Negocios
            </h1>
            <p className={LEAD_CLASS}>
              Precios en MXN. Anual = 2 meses de descuento. Kadesh AI está en todos los planes: administrada usa
              créditos del plan; con tu API key no descuenta.
            </p>
          </div>
          <SubscriptionProvider companyId={null}>
            <PlansSection hideBackLink hideHeader showBtnStart={false} />
          </SubscriptionProvider>
        </Container>
      </section>
    );
  }

  return (
    <Section id="precios" ariaLabelledby="precios-title">
      <SectionHeading
        id="precios-title"
        title={
          <>
            Planes desde $399 al mes. Empieza <Accent>gratis.</Accent>
          </>
        }
        question="¿Cuánto cuesta extraer leads con Kadesh?"
        lead="Precios en MXN: Starter 399, Pro 799 y Agencia 1,999. Prueba 7 días con 70 créditos, sin tarjeta."
      />
      <SubscriptionProvider companyId={null}>
        <PlansSection hideBackLink hideHeader showBtnStart={false} />
      </SubscriptionProvider>
    </Section>
  );
}
