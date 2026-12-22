import { PRO_PLAN_PUBLIC } from "kadesh/components/pricing/constants";
import { Accent, BigStat, Container, MonoMeta, PillButton, TITLE_CLASS } from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

const COST_PER_LEAD = PRO_PLAN_PUBLIC.costPerLeadMxn.toFixed(2);

/**
 * Compared with the client's real alternative (building the list by hand or buying a database),
 * not with Meta Ads: whoever lands here is not choosing between ad channels. The Meta Ads
 * comparison stays in the FAQ.
 */
const OPTIONS = [
  { option: "Armar la lista a mano", gets: "Lo que alcances a copiar", time: "Días por cada lista", highlight: false },
  { option: "Base de datos comprada", gets: "Contactos de antigüedad desconocida", time: "Inmediato, pero envejece", highlight: false },
  {
    option: `Kadesh Pro ($${PRO_PLAN_PUBLIC.monthlyMxn}/mes)`,
    gets: `${PRO_PLAN_PUBLIC.leadLimit} negocios con teléfono, sin repetidos`,
    time: "Menos de 1 minuto por búsqueda",
    highlight: true,
  },
] as const;

/** Cost per lead: the dark band with the one big number of the page. */
export default function LeadCostComparisonSection() {
  return (
    <section id="costo-leads" aria-labelledby="costo-leads-title" className="scroll-mt-24 py-6 lg:py-10">
      <Container>
        <div className="relative isolate overflow-hidden rounded-k-stage bg-[#141414] px-5.5 py-10 text-[#f4f2ef] sm:px-10 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:px-16 lg:py-18">
          <div
            aria-hidden
            className="absolute -bottom-2/5 -right-[10%] -z-10 aspect-square w-3/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_40%,transparent),transparent_65%)]"
          />
          <div>
            <h2 id="costo-leads-title" className={`${TITLE_CLASS} text-white`}>
              Cada prospecto te cuesta menos que una <Accent onDark>llamada.</Accent>
            </h2>
            <p className="mt-4.5 max-w-[56ch] text-lg leading-[1.6] text-[#cfccc8]">
              <strong className="font-semibold text-white">
                ¿Cuánto cuesta un prospecto en Kadesh frente a armar o comprar una lista?
              </strong>{" "}
              Armar una lista de {PRO_PLAN_PUBLIC.leadLimit} negocios a mano le toma a un vendedor varios
              días. Una base comprada en Excel cuesta miles de pesos y nadie te dice cuántos números
              siguen activos. Con Kadesh Pro tienes {PRO_PLAN_PUBLIC.leadLimit} negocios nuevos al mes por
              ${PRO_PLAN_PUBLIC.monthlyMxn}: unos ${COST_PER_LEAD} por prospecto, con teléfono y dirección
              del día de hoy.
            </p>
            <PillButton href={TRIAL_CTA_HREF} variant="light" fullWidthOnPhone className="mt-7">
              {TRIAL_CTA_LABEL}
            </PillButton>
          </div>

          <div className="mt-11 lg:mt-0">
            <BigStat
              size="xl"
              tone="onDark"
              unit="MXN"
              value={`$${COST_PER_LEAD}`}
              label={
                <MonoMeta className="!text-[#9a9793]">
                  por prospecto con teléfono · Plan Pro ${PRO_PLAN_PUBLIC.monthlyMxn}/mes ·{" "}
                  {PRO_PLAN_PUBLIC.leadLimit} créditos
                </MonoMeta>
              }
            />
            <table className="mt-7 w-full border-t border-[#2c2c2c] text-left text-[0.95rem]">
              <caption className="sr-only">
                Comparativa entre armar una lista a mano, comprar una base de datos y Kadesh Pro
              </caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Opción</th>
                  <th scope="col">Qué recibes</th>
                  <th scope="col">Tiempo</th>
                </tr>
              </thead>
              <tbody>
                {OPTIONS.map((row) => (
                  <tr key={row.option} className="border-b border-[#2c2c2c] align-top">
                    <th
                      scope="row"
                      className={`py-3.5 pr-3 font-medium ${row.highlight ? "text-white" : "text-[#cfccc8]"}`}
                    >
                      {row.option}
                      <span className={`mt-0.5 block text-[0.85rem] font-normal ${row.highlight ? "text-[#cfccc8]" : "text-[#9a9793]"}`}>
                        {row.gets}
                      </span>
                    </th>
                    <td className={`py-3.5 text-right font-semibold ${row.highlight ? "text-k-accent" : "text-white"}`}>
                      {row.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Container>
    </section>
  );
}
