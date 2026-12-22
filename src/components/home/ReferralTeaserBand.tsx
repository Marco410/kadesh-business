import { Routes } from "kadesh/core/routes";
import { Container, PillButton } from "kadesh/components/brand";

/**
 * Short strip near the footer. The full program lives on /referidos: in the middle of the home it
 * distracted people who came to try the product, and a late calculator showed $0 commissions.
 */
export default function ReferralTeaserBand() {
  return (
    <section aria-label="Programa de referidos" className="pb-14 pt-2 lg:pb-20">
      <Container>
        <div className="flex flex-col items-start gap-5 rounded-k-card bg-k-tile px-6 py-6 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="max-w-[62ch] leading-relaxed text-k-ink-body">
            <strong className="font-k-display font-semibold text-k-ink">
              ¿Recomiendas herramientas a otros negocios? Gana con Kadesh.
            </strong>{" "}
            20% del primer pago y 10% mensual mientras tu referido siga activo (hasta 12 meses).
          </p>
          <PillButton href={Routes.referidos} variant="ghost" size="sm" arrow={false}>
            Ver programa de referidos
          </PillButton>
        </div>
      </Container>
    </section>
  );
}
