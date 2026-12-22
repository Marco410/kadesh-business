import {
  Clock01Icon,
  Location01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import {
  Accent,
  Container,
  DataChip,
  DeviceFrame,
  DISPLAY_CLASS,
  LEAD_CLASS,
  MediaStage,
  MonoMeta,
  PillButton,
} from "kadesh/components/brand";
import {
  DEMO_CTA_HREF,
  DEMO_CTA_LABEL,
  TRIAL_CTA_HREF,
  TRIAL_CTA_LABEL,
  TRIAL_PERKS,
} from "kadesh/components/home/landing-cta";
import {
  MIN_COMPANIES_TO_SHOW,
  fetchLandingStats,
  roundDownForDisplay,
} from "kadesh/components/home/landing-stats";
import { HOME_SHOTS } from "kadesh/components/home/images";
import { HERO_TESTIMONIAL } from "kadesh/components/home/testimonials";

const numberFormat = new Intl.NumberFormat("es-MX");
const MIN_LEADS_TO_SHOW = 100;
const MIN_CITIES_TO_SHOW = 5;

/**
 * Hero (brand v2): promise, two CTAs, perks and the one real testimonial on the left; the real
 * extraction screen on a dark stage with data chips on the right; live figures underneath.
 * Server Component with no entrance fade on the copy: the headline is the LCP on phones.
 * The chips' settle-in (`k-chip-in` in globals.css) is the page's one authored motion.
 */
export default async function HeroSection() {
  const stats = await fetchLandingStats();
  const shot = HOME_SHOTS.extraction;

  // Live counts only once they say something: a fresh or failing back shows no row, never "0+".
  const proof =
    stats && stats.leadsWithPhone >= MIN_LEADS_TO_SHOW && stats.cities >= MIN_CITIES_TO_SHOW
      ? [
          stats.companies >= MIN_COMPANIES_TO_SHOW
            ? { value: `${numberFormat.format(roundDownForDisplay(stats.companies))}+`, label: "empresas prospectan con Kadesh" }
            : { value: `${numberFormat.format(roundDownForDisplay(stats.leadsWithPhone))}+`, label: "negocios con teléfono para llamar" },
          { value: `${numberFormat.format(roundDownForDisplay(stats.cities))}+`, label: "ciudades con prospectos" },
          { value: "< 1 min", label: "para tu primera lista" },
        ]
      : null;

  return (
    <header id="inicio" className="pb-6 pt-28 lg:pb-8 lg:pt-36">
      <Container>
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <div>
            <h1 className={`${DISPLAY_CLASS} text-k-ink`}>
              Encuentra cientos de clientes en tu ciudad, en menos de un <Accent>minuto.</Accent>
            </h1>
            <p className={`${LEAD_CLASS} mt-5.5`}>
              Kadesh saca negocios reales de Google Maps e INEGI con su teléfono y los deja en un CRM
              listo para llamar o mandar WhatsApp. Sin comprar bases de datos que ya no contestan.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone>
                {TRIAL_CTA_LABEL}
              </PillButton>
              <PillButton href={DEMO_CTA_HREF} variant="ghost" arrow={false} fullWidthOnPhone>
                {DEMO_CTA_LABEL}
              </PillButton>
            </div>
            <MonoMeta className="mt-4.5">{TRIAL_PERKS.join(" · ")}</MonoMeta>
            <p className="mt-7 max-w-[52ch] border-t border-k-line pt-5 text-[0.95rem] leading-relaxed text-k-ink-body">
              <b className="font-k-display font-semibold text-k-ink">«{HERO_TESTIMONIAL.quote}»</b> —{" "}
              {HERO_TESTIMONIAL.name}
            </p>
          </div>

          <MediaStage>
            <DeviceFrame
              variant="laptop"
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(min-width: 1280px) 34rem, (min-width: 1024px) 40vw, 92vw"
              priority
            />
            <DataChip
              icon={Tick02Icon}
              iconTone="ink"
              value="18 leads nuevos"
              label="Restaurantes en Morelia"
              className="k-chip-in absolute left-3.5 top-3.5 sm:left-6.5 sm:top-5.5"
            />
            <DataChip
              icon={Location01Icon}
              value="Radio de 2 km"
              label="Tú eliges el punto en el mapa"
              className="k-chip-in absolute bottom-4 right-3.5 [--k-chip-delay:160ms] sm:bottom-5.5 sm:right-6.5"
            />
            <DataChip
              icon={Clock01Icon}
              value="< 1 minuto"
              label="Google Maps e INEGI"
              className="k-chip-in absolute bottom-5.5 left-6.5 hidden [--k-chip-delay:320ms] sm:flex"
            />
          </MediaStage>
        </div>

        {proof ? (
          <dl aria-label="Kadesh en números" className="mt-7 grid grid-cols-3 gap-2 lg:mt-10 lg:gap-3">
            {proof.map((item) => (
              <div key={item.label} className="flex flex-col rounded-[1.25rem] border border-k-line bg-k-surface p-4 lg:px-6 lg:py-5.5">
                <dt className="order-2 mt-1.5 text-[0.82rem] leading-snug text-k-ink-muted">{item.label}</dt>
                <dd className="order-1 font-k-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-k-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Container>
    </header>
  );
}
