import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  GOOGLE_PLACE_CATEGORIES,
  NICHE_TARGET_MAPPING,
} from "kadesh/constants/constans";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import {
  Accent,
  BrandScope,
  Container,
  DeviceFrame,
  DISPLAY_CLASS,
  LEAD_CLASS,
  MediaStage,
  PillButton,
  Section,
  SectionHeading,
  TITLE_CLASS,
} from "kadesh/components/brand";
import { HOME_SHOTS } from "kadesh/components/home/images";
import { BrandNavigation, Footer } from "kadesh/components/layout";

const WHATSAPP_E164 = "5214439382330";

type NichePageProps = {
  params: Promise<{ nicho: string }>;
};

const categoryLabelByValue = new Map(
  GOOGLE_PLACE_CATEGORIES.map((item) => [item.value, item.label] as const)
);

function getNicheData(slug: string) {
  return NICHE_TARGET_MAPPING[slug];
}

function getIdealClientLabel(value: string): string {
  return categoryLabelByValue.get(value as (typeof GOOGLE_PLACE_CATEGORIES)[number]["value"]) ?? value;
}

export function generateStaticParams() {
  return Object.keys(NICHE_TARGET_MAPPING).map((nicho) => ({ nicho }));
}

export async function generateMetadata({
  params,
}: NichePageProps): Promise<Metadata> {
  const { nicho } = await params;
  const nicheData = getNicheData(nicho);

  if (!nicheData) {
    return {
      title: "Página no encontrada | Kadesh",
      robots: { index: false, follow: false },
    };
  }

  const top3 = nicheData.idealClients
    .slice(0, 3)
    .map(getIdealClientLabel)
    .join(", ");

  const title = `Cómo conseguir clientes potenciales para ${nicheData.title} en 2026 | Kadesh`;
  const description = `Descubre cómo extraer de Google Maps a tus mejores clientes: ${top3} y más. Prueba Kadesh por 7 días.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://kadesh.com.mx/clientes-para-${nicho}`,
    },
    openGraph: {
      title,
      description,
      url: `https://kadesh.com.mx/clientes-para-${nicho}`,
      siteName: "Kadesh",
      locale: "es_MX",
      type: "article",
    },
  };
}

export default async function NicheLandingPage({ params }: NichePageProps) {
  const { nicho } = await params;
  const nicheData = getNicheData(nicho);

  if (!nicheData) {
    notFound();
  }

  const mailSubject = `Ayuda para conseguir clientes para mi negocio de ${nicheData.title}`;
  const mailHref = `mailto:contacto@kadesh.com.mx?subject=${encodeURIComponent(mailSubject)}`;
  const waText = `Hola Kadesh, necesito ayuda para conseguir clientes para mi negocio de ${nicheData.title}.`;
  const waHref = `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(waText)}`;

  const shot = HOME_SHOTS.extraction;

  return (
    <BrandScope product="negocios">
      <BrandNavigation />
      <main className="min-h-screen">
        <header className="pb-6 pt-28 lg:pb-10 lg:pt-36">
          <Container>
            <div className="grid gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
              <div>
                <h1 className={`${DISPLAY_CLASS} text-k-ink`}>
                  Consigue clientes <Accent>reales</Accent> y verificados para {nicheData.title}
                </h1>
                <p className={`${LEAD_CLASS} mt-5.5`}>
                  Como profesional en {nicheData.title}, tu tiempo es valioso. No dependas de recomendaciones; tus
                  mejores clientes ya están en Google Maps esperando que los contactes.
                </p>
              </div>
              <MediaStage padding="flush" className="min-w-0 p-4 sm:p-8 lg:p-10">
                <DeviceFrame
                  variant="laptop"
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  sizes="(min-width: 1280px) 34rem, (min-width: 1024px) 40vw, 92vw"
                  priority
                />
              </MediaStage>
            </div>
          </Container>
        </header>

        <Section ariaLabelledby="clientes-ideales-title">
          <SectionHeading
            id="clientes-ideales-title"
            title="Tus clientes ideales"
            lead="Aquí tienes segmentos recomendados para arrancar tu prospección en Kadesh."
          />
          <div className="rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-8 lg:p-10">
            <h3 className="font-k-display text-[1.35rem] font-bold leading-tight tracking-[-0.025em] text-k-ink">
              Negocios recomendados en Google Maps
            </h3>
            <p className="mt-2 leading-relaxed text-k-ink-body">
              Búscalos en Kadesh y obtén su información en segundos.
            </p>
            <ul className="mt-6 grid border-t border-k-line sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
              {nicheData.idealClients.map((target) => (
                <li key={target} className="flex items-center gap-3 border-b border-k-line py-4">
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-k-tile text-k-accent-strong"
                  >
                    <HugeiconsIcon icon={Location01Icon} size={17} strokeWidth={1.8} />
                  </span>
                  <span className="font-k-display text-[1.1rem] font-semibold tracking-[-0.015em] text-k-ink first-letter:uppercase">
                    {getIdealClientLabel(target)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <section aria-labelledby="empezar-title" className="pb-18 lg:pb-30">
          <Container>
            <div className="relative isolate overflow-hidden rounded-k-stage bg-[#141414] px-6 py-12 text-[#f4f2ef] sm:px-12 sm:py-16 lg:px-16">
              <div
                aria-hidden
                className="absolute -right-1/4 -top-1/3 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
              />
              <h2 id="empezar-title" className={`${TITLE_CLASS} max-w-3xl text-white`}>
                ¿No sabes por dónde empezar tu prospección?
              </h2>
              <p className="mt-5 max-w-[58ch] text-lg leading-[1.6] text-[#cfccc8]">
                Cuéntanos un poco sobre tu negocio y te ayudamos a obtener los clientes que necesitas.
              </p>
              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <PillButton href={mailHref} variant="light" fullWidthOnPhone>
                  Enviar correo a Kadesh
                </PillButton>
                <PillButton href={waHref} external variant="ghost-on-dark" arrow={false} fullWidthOnPhone>
                  Escribir por WhatsApp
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
