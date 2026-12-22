import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  HeartAddIcon,
  KanbanIcon,
  Location01Icon,
  Shield01Icon,
  Tick02Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import {
  Accent,
  BentoGrid,
  BentoTile,
  BrandScope,
  Container,
  DeviceFrame,
  DISPLAY_CLASS,
  MediaStage,
  MonoMeta,
  PillButton,
  Section,
  SectionHeading,
  TILE_TITLE_CLASS,
  TITLE_CLASS,
} from "kadesh/components/brand";
import { HOME_SHOTS } from "kadesh/components/home/images";
import { BrandNavigation, Footer } from "kadesh/components/layout";
import { Routes } from "kadesh/core/routes";

const PROBLEM_POINTS = [
  {
    title: "Herramientas desconectadas",
    description:
      "Un CRM por un lado, Excel por otro, WhatsApp para cotizar y Trello para operar. Cada día se pierde contexto entre plataformas.",
  },
  {
    title: "Penalización por crecer",
    description:
      "Contratas más vendedores y la factura se dispara: la competencia cobra por asiento y castiga exactamente lo que quieres lograr.",
  },
  {
    title: "Prospección sin sistema",
    description:
      "Horas en Google Maps sin pipeline claro. Los leads se enfrían, el seguimiento se rompe y el cierre se vuelve impredecible.",
  },
] as const;

const ECOSYSTEM_FEATURES = [
  "Radar de Prospección: extrae clientes de Google Maps en tiempo real",
  "CRM integrado con pipeline y seguimiento comercial",
  "Cotizador financiero profesional listo para enviar",
  "Tableros Kanban para operar proyectos sin salir de la plataforma",
  "Tarifa plana con usuarios ilimitados: crece tu equipo sin sorpresas en la factura",
] as const;

const BELIEFS = [
  "El software comercial debe simplificar, no complicar.",
  "Crecer no debería costarte más por cada persona en tu equipo.",
  "La tecnología con propósito puede transformar industrias enteras.",
  "El impacto social y el éxito comercial pueden ir de la mano.",
] as const;

const ABOUT_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Conócenos | KADESH Negocios",
  description:
    "Conoce la historia de KADESH: ecosistema operativo todo-en-uno para equipos de ventas B2B y agencias. Prospección, CRM, cotizador y Kanban con usuarios ilimitados.",
  url: "https://kadesh.com.mx/conocenos",
  inLanguage: "es-MX",
  isPartOf: {
    "@type": "WebSite",
    name: "KADESH Negocios",
    url: "https://kadesh.com.mx",
  },
  about: {
    "@type": "Organization",
    name: "KADESH Negocios",
    url: "https://kadesh.com.mx",
    description:
      "Ecosistema operativo todo-en-uno para ventas B2B: prospección en Google Maps, CRM, cotizador y tableros Kanban con tarifa plana y usuarios ilimitados.",
    areaServed: {
      "@type": "Country",
      name: "México",
    },
    knowsAbout: [
      "Prospección B2B",
      "CRM de ventas",
      "Leads desde Google Maps",
      "Automatización comercial",
      "Software todo-en-uno para agencias",
    ],
  },
};

const BODY_CLASS = "text-lg leading-[1.6] text-k-ink-body";

/** Hugeicon in a circle: the only icon treatment on brand v2 (never a colored square). */
function IconCircle({ icon, tone = "tile" }: { icon: typeof Shield01Icon; tone?: "tile" | "surface" | "onInk" }) {
  return (
    <span
      aria-hidden
      className={`grid size-11 shrink-0 place-items-center rounded-full ${
        tone === "onInk"
          ? "bg-k-accent text-[#141414]"
          : tone === "surface"
            ? "bg-k-surface text-k-accent-strong"
            : "bg-k-tile text-k-accent-strong"
      }`}
    >
      <HugeiconsIcon icon={icon} size={20} strokeWidth={1.8} />
    </span>
  );
}

function ValueTile({
  icon,
  title,
  tone,
  className,
  children,
}: {
  icon: typeof Shield01Icon;
  title: string;
  tone: "surface" | "ink" | "tile";
  className: string;
  children: ReactNode;
}) {
  const onInk = tone === "ink";
  return (
    <BentoTile tone={tone} className={`flex flex-col gap-5 sm:p-8 ${className}`}>
      <IconCircle icon={icon} tone={onInk ? "onInk" : tone === "tile" ? "surface" : "tile"} />
      <div className="mt-auto">
        <h3 className={TILE_TITLE_CLASS}>{title}</h3>
        <p className={`mt-2.5 leading-relaxed ${onInk ? "opacity-80" : "text-k-ink-body"}`}>{children}</p>
      </div>
    </BentoTile>
  );
}

/**
 * "Conócenos" on brand v2: manifesto, the problem, the origin story (Kadesh Pet), vision and
 * values, and the trial CTA. Server Component with no entrance fades (DESIGN.md → Movimiento).
 * Only real screenshots: the old AI-generated images of people were dropped (see README).
 */
export default function ConocenosPage() {
  const crmShot = HOME_SHOTS.crmClients;
  const mapShot = HOME_SHOTS.extraction;

  return (
    <BrandScope product="negocios">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ABOUT_STRUCTURED_DATA),
        }}
      />
      <BrandNavigation />

      <main className="min-h-screen">
        {/* Manifesto */}
        <header className="pb-10 pt-28 lg:pb-14 lg:pt-40">
          <Container>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
              <h1 className={`${DISPLAY_CLASS} text-k-ink`}>
                Transformamos la forma en que las empresas <Accent>crecen</Accent>
              </h1>
              <div>
                <p className={BODY_CLASS}>
                  Kadesh es un ecosistema operativo todo-en-uno para equipos de ventas B2B y agencias.
                  Unimos prospección, CRM, cotizaciones y operación en una sola plataforma — con tarifa
                  plana y usuarios ilimitados — para que dejes de pelear con el software y te enfoques en
                  cerrar negocios.
                </p>
                <MonoMeta className="mt-5">Prospección · CRM · Cotizador · Kanban · Usuarios ilimitados</MonoMeta>
              </div>
            </div>
          </Container>
        </header>

        {/* The problem */}
        <Section id="el-problema" ariaLabelledby="problema-heading">
          <SectionHeading
            id="problema-heading"
            title={
              <>
                Odiamos que crezcas pagando de <Accent>más</Accent> por herramientas rotas
              </>
            }
            lead="Las agencias y equipos comerciales B2B no fallan por falta de talento. Fallan porque operan con software fragmentado, procesos manuales y un modelo de precios que les cobra más cada vez que contratan a alguien nuevo."
          />

          <ul className="border-t border-k-line">
            {PROBLEM_POINTS.map((point) => (
              <li
                key={point.title}
                className="grid gap-2 border-b border-k-line py-6 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:gap-10 lg:py-8"
              >
                <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>{point.title}</h3>
                <p className="max-w-[62ch] leading-relaxed text-k-ink-body">{point.description}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
            <div>
              <h3 className="font-k-display text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.1] tracking-[-0.03em] text-k-ink text-balance">
                Un ecosistema, no un parche más
              </h3>
              <p className={`${BODY_CLASS} mt-4 max-w-[58ch]`}>
                Kadesh resuelve la fragmentación de punta a punta. Todo lo que tu equipo necesita para
                prospectar, vender y operar vive en un solo lugar — sin integraciones frágiles ni licencias
                que se multiplican con cada contratación.
              </p>
              <ul className="mt-6 space-y-3">
                {ECOSYSTEM_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 leading-relaxed text-k-ink-body">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-k-ink text-k-on-ink"
                    >
                      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.2} />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <MediaStage padding="flush" className="min-w-0 p-4 sm:p-8 lg:p-10">
              <DeviceFrame
                variant="laptop"
                src={crmShot.src}
                alt={crmShot.alt}
                width={crmShot.width}
                height={crmShot.height}
                sizes="(min-width: 1280px) 36rem, (min-width: 1024px) 45vw, 92vw"
              />
            </MediaStage>
          </div>
        </Section>

        {/* Origin story */}
        <Section id="nuestra-historia" tone="surface" ariaLabelledby="historia-heading">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
            <MediaStage padding="flush" className="order-2 min-w-0 p-4 sm:p-8 lg:order-1 lg:p-10">
              <DeviceFrame
                variant="laptop"
                src={mapShot.src}
                alt="Motor de geolocalización de KADESH: extracción de prospectos con un radio de búsqueda y pines en el mapa"
                width={mapShot.width}
                height={mapShot.height}
                sizes="(min-width: 1280px) 34rem, (min-width: 1024px) 42vw, 92vw"
              />
            </MediaStage>

            <div className="order-1 lg:order-2">
              <h2 id="historia-heading" className={`${TITLE_CLASS} text-k-ink`}>
                De refugio para animales a radar de <Accent>ventas</Accent>
              </h2>
              <div className={`${BODY_CLASS} mt-6 max-w-[60ch] space-y-4`}>
                <p>
                  El motor de geolocalización de Kadesh no nació en una sala de juntas. Durante tres años lo
                  desarrollamos para{" "}
                  <a
                    href="https://pet.kadesh.com.mx/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-k-ink underline decoration-k-accent underline-offset-3 hover:text-k-accent-strong"
                  >
                    Kadesh Pet
                  </a>
                  : una plataforma de mapas diseñada para reportar, buscar y rescatar animales perdidos,
                  conectándolos con veterinarias cercanas.
                </p>
                <p>
                  <strong className="font-semibold text-k-ink">Kadesh</strong> significa &ldquo;lugar
                  sagrado&rdquo; o &ldquo;refugio&rdquo;. Esa es la esencia que llevamos en el nombre:
                  tecnología con propósito, creada para conectar lo que importa en el mapa correcto.
                </p>
                <p>
                  Cuando el proyecto de mascotas se pausó por falta de capital y fuerza de marketing,
                  descubrimos algo poderoso: la misma tecnología que localizaba animales en tiempo real
                  podía transformar la prospección comercial B2B. Así nació nuestro{" "}
                  <strong className="font-semibold text-k-ink">Radar de Prospección</strong>: de salvar
                  vidas en el mapa a impulsar el crecimiento de empresas que lo necesitan.
                </p>
              </div>
              <div className="mt-7 flex items-start gap-4 rounded-k-card bg-k-tile p-5 sm:p-6">
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-k-surface text-k-accent-strong"
                >
                  <HugeiconsIcon icon={Location01Icon} size={20} strokeWidth={1.8} />
                </span>
                <p className="leading-relaxed text-k-ink-body">
                  Hoy esa misma precisión geográfica ayuda a dueños de agencias y directores de ventas a
                  encontrar clientes reales en Google Maps — con datos verificables y un pipeline listo para
                  actuar.
                </p>
              </div>
            </div>
          </div>
        </Section>

        {/* Vision and values */}
        <Section id="vision-valores" ariaLabelledby="vision-heading">
          <SectionHeading
            id="vision-heading"
            title={
              <>
                Crecemos contigo — hoy en negocios, mañana en impacto <Accent>social</Accent>
              </>
            }
            lead="Nuestro objetivo es empoderar a las empresas para que aumenten sus ventas y optimicen su operación. A largo plazo, el éxito comercial de Kadesh SaaS nos permitirá financiar y reactivar la misión original con los animales."
          />

          <BentoGrid>
            <ValueTile icon={Shield01Icon} title="Transparencia total" tone="surface" className="md:col-span-3">
              Sin letra chica ni costos ocultos. Sabes exactamente qué pagas y qué obtienes desde el primer día.
            </ValueTile>
            <ValueTile icon={UserMultiple02Icon} title="Tarifa justa" tone="ink" className="md:col-span-3">
              Usuarios ilimitados en un modelo de tarifa plana. No castigamos tu crecimiento cobrando por cada
              persona que sumes al equipo.
            </ValueTile>
            <ValueTile icon={HeartAddIcon} title="Compromiso dual" tone="tile" className="md:col-span-2">
              El éxito comercial de hoy financia la misión social de mañana. Cada empresa que crece con Kadesh
              nos acerca a reactivar Kadesh Pet.
            </ValueTile>
            <BentoTile tone="surface" className="sm:p-8 md:col-span-4">
              <div className="flex items-center gap-3">
                <IconCircle icon={KanbanIcon} />
                <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>Lo que creemos</h3>
              </div>
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {BELIEFS.map((belief) => (
                  <li key={belief} className="flex items-start gap-3 leading-relaxed text-k-ink-body">
                    <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-k-ink" />
                    <span>{belief}</span>
                  </li>
                ))}
              </ul>
            </BentoTile>
          </BentoGrid>
        </Section>

        {/* Closing CTA */}
        <section id="cta-conocenos" aria-labelledby="cta-conocenos-heading" className="scroll-mt-24 pb-18 lg:pb-30">
          <Container>
            <div className="relative isolate overflow-hidden rounded-k-stage bg-[#141414] px-6 py-12 text-[#f4f2ef] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
              <div
                aria-hidden
                className="absolute -right-1/4 -top-1/3 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
              />
              <div className="max-w-3xl">
                <h2 id="cta-conocenos-heading" className={`${TITLE_CLASS} text-white`}>
                  Forma parte de esta historia de <Accent onDark>crecimiento</Accent>
                </h2>
                <p className="mt-5 max-w-[58ch] text-lg leading-[1.6] text-[#cfccc8]">
                  Prueba Kadesh durante 7 días con acceso al ecosistema completo: prospección en Google Maps,
                  CRM, cotizador y tableros Kanban — con usuarios ilimitados y sin sorpresas en tu factura.
                </p>
                <MonoMeta className="mt-4 !text-[#9a9793]">7 días de prueba · Cancela cuando quieras</MonoMeta>
                <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <PillButton href={Routes.auth.register} variant="light" fullWidthOnPhone>
                    Inicia tu prueba de 7 días
                  </PillButton>
                  <PillButton href={Routes.precios} variant="ghost-on-dark" arrow={false} fullWidthOnPhone>
                    Ver planes y precios
                  </PillButton>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </BrandScope>
  );
}
