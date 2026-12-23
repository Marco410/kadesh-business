import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Image01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import {
  Accent,
  BentoGrid,
  BentoTile,
  BrandScope,
  Container,
  DeviceFrame,
  FaqAccordion,
  LEAD_CLASS,
  MonoMeta,
  PillButton,
  Section,
  SectionHeading,
  TILE_TITLE_CLASS,
  TITLE_CLASS,
} from "kadesh/components/brand";
import {
  DIAGNOSIS_HREF,
  DIAGNOSIS_SECTION_ID,
  FAQS,
  FORM_COPY,
  HERO,
  HERO_CTA_ID,
  LETTER,
  ONE_PLACE,
  PACKAGES,
  PACKAGES_NOTE,
  PACKAGES_PAYMENT_NOTE,
  PACKAGES_TAX_LABEL,
  SUPPORT_PLAN,
  PORTFOLIO,
  PORTFOLIO_INTRO,
  POS_SERVICE,
  PROJECTS_SECTION_ID,
  SERVICES,
  SIGNATURE,
  STEPS,
  STEPS_NOTE,
  TOP_ID,
  TRUST_POINTS,
  needWhatsAppUrl,
  type PortfolioProject,
} from "./constants";
import { OneSystemScene, TodayScene } from "./AdScenes";
import ContactLink from "./ContactLink";
import DiagnosisForm from "./DiagnosisForm";
import { ServicesFooter, ServicesHeader } from "./ServicesChrome";
import ServicesWhatsAppButton from "./ServicesWhatsAppButton";
import StickyContactBar from "./StickyContactBar";

/** Payment stages, read from the same note the page prints (50 / 30 / 20). */
const PAYMENT_STAGES = [
  { share: 50, label: "Al iniciar" },
  { share: 30, label: "A mitad" },
  { share: 20, label: "Al entregar" },
] as const;

/** Title of the one big tile in a bento (systems, the featured project). */
const BIG_TILE_TITLE_CLASS =
  "font-k-display text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-balance";

/** "…en un sistema propio." -> ["…en un sistema ", "propio."]: the last word takes the serif accent. */
function splitLastWord(text: string): [string, string] {
  const index = text.lastIndexOf(" ");
  return index === -1 ? ["", text] : [text.slice(0, index + 1), text.slice(index + 1)];
}

function Signature() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-full bg-k-ink font-k-display text-sm font-bold text-k-on-ink"
      >
        {SIGNATURE.initials}
      </span>
      <span className="leading-tight">
        <span className="block font-k-display text-[0.95rem] font-semibold text-k-ink">{SIGNATURE.name}</span>
        <span className="block text-sm text-k-ink-muted">{SIGNATURE.role}</span>
      </span>
    </div>
  );
}

/** Hugeicons sit in circles (DESIGN.md → Shapes), never in colored squares. */
function IconCircle({ icon, tone = "tile" }: { icon: typeof Tick02Icon; tone?: "tile" | "accent" }) {
  return (
    <span
      aria-hidden
      className={`grid size-10 shrink-0 place-items-center rounded-full ${
        tone === "accent" ? "bg-k-accent text-[#141414]" : "bg-k-tile text-k-ink"
      }`}
    >
      <HugeiconsIcon icon={icon} size={20} strokeWidth={1.8} />
    </span>
  );
}

function ProjectLink({ project }: { project: PortfolioProject }) {
  if (!project.url || !project.urlLabel) return null;
  const className =
    "mt-auto inline-flex items-center gap-1 pt-5 text-[0.95rem] font-semibold text-k-accent-strong underline-offset-4 hover:underline";
  return (
    <a href={project.url} target="_blank" rel="noopener" className={className}>
      {project.urlLabel}
      <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
    </a>
  );
}

/** A project tile: its real home page in a browser frame over a tile, then name, line and link. */
function ProjectTile({ project, wide = false }: { project: PortfolioProject; wide?: boolean }) {
  return (
    <BentoTile
      padded={false}
      tone="surface"
      className={`flex flex-col ${project.pending ? "!border-2 !border-dashed !shadow-none" : ""} ${
        wide ? "md:col-span-6 md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : "md:col-span-3"
      }`}
    >
      <div className={`bg-k-tile p-4 sm:p-6 ${wide ? "md:p-8" : ""}`}>
        {project.image ? (
          <DeviceFrame
            variant="browser"
            src={project.image}
            alt={project.imageAlt}
            width={800}
            height={500}
            sizes={wide ? "(min-width: 1280px) 44rem, (min-width: 768px) 58vw, 92vw" : "(min-width: 1280px) 34rem, (min-width: 768px) 45vw, 92vw"}
          />
        ) : (
          <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-[18px] border border-k-line bg-k-surface text-sm text-k-ink-muted">
            <HugeiconsIcon icon={Image01Icon} size={28} aria-hidden />
            <span>[PENDIENTE: captura]</span>
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col p-6 ${wide ? "md:justify-center md:p-10" : ""}`}>
        <h3 className={`${wide ? BIG_TILE_TITLE_CLASS : TILE_TITLE_CLASS} text-k-ink`}>
          {project.name}
        </h3>
        <p className="mt-2.5 max-w-[46ch] leading-relaxed text-k-ink-body">{project.description}</p>
        <ProjectLink project={project} />
      </div>
    </BentoTile>
  );
}

/**
 * Kadesh's custom development services, the landing of the Facebook ad: «Carta de Marco» on brand
 * v2, built to get a WhatsApp message. It is not Kadesh Negocios and must not show or
 * link to it, so it has its own header and footer (`ServicesChrome`). Server-rendered; only the
 * contact links, the sticky bar, the FAQ and the form are client components.
 */
export default function ServicesPage() {
  const [featured, ...otherProjects] = PORTFOLIO;
  const [titleStart, titleAccent] = splitLastWord(HERO.title);

  return (
    <BrandScope product="negocios">
      <ServicesHeader />
      <main id={TOP_ID} className="min-h-screen">
        {/* The ad's first image: same headline, same notebook, sheet and chat */}
        <header className="pb-6 pt-24 lg:pb-10 lg:pt-36">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
              <div>
                <p className="text-xl leading-snug text-k-ink-body">{HERO.greeting}</p>
                <h1 className={`${TITLE_CLASS} mt-3 text-k-ink`}>
                  {titleStart}
                  <Accent>{titleAccent}</Accent>
                </h1>
                <p className={`${LEAD_CLASS} mt-5`}>{HERO.subtitle}</p>
                <div id={HERO_CTA_ID} className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <ServicesWhatsAppButton label={HERO.whatsAppCta} placement="hero" variant="accent" />
                </div>
                <a
                  href={DIAGNOSIS_HREF}
                  className="mt-5 inline-block py-1 font-semibold text-k-accent-strong underline underline-offset-4"
                >
                  {HERO.formCta}
                </a>
              </div>
              <TodayScene />
            </div>
          </Container>
        </header>

        {/* The ad's text */}
        <Section ariaLabelledby="services-letter">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
            <h2 id="services-letter" className={`${TITLE_CLASS} text-k-ink`}>
              {LETTER.title}
            </h2>
            <div>
              <div className="flex flex-col gap-5 text-[1.12rem] leading-relaxed text-k-ink-body">
                {LETTER.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-8 border-t border-k-line pt-6">
                <Signature />
              </div>
            </div>
          </div>
        </Section>

        {/* The ad's second image; its tags open WhatsApp with the message written */}
        <section aria-labelledby="services-one-place">
          <Container>
            <div className="grid gap-10 rounded-k-stage bg-k-stage px-5 py-12 text-[#f4f2ef] sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-14 lg:py-16">
              <div>
                <h2 id="services-one-place" className={`${TITLE_CLASS} text-white`}>
                  {ONE_PLACE.title}
                </h2>
                <p className="mt-4 text-[1.12rem] text-[#cfccc8]">{ONE_PLACE.subtitle}</p>
                <p className="mt-8 max-w-[40ch] font-semibold leading-snug text-white">{ONE_PLACE.prompt}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {ONE_PLACE.needs.map((need) => (
                    <li key={need.label}>
                      <ContactLink
                        href={needWhatsAppUrl(need.topic)}
                        placement="need"
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4.5 font-k-display font-semibold text-[#141414] transition-colors hover:bg-k-accent"
                      >
                        <HugeiconsIcon icon={WhatsappIcon} size={18} aria-hidden />
                        {need.label}
                      </ContactLink>
                    </li>
                  ))}
                </ul>
              </div>
              <OneSystemScene />
            </div>
          </Container>
        </section>

        {/* The ad's third image: the sequence matters, so the steps are numbered */}
        <Section ariaLabelledby="services-how">
          <h2 id="services-how" className={`${TITLE_CLASS} text-k-ink`}>
            Primero platicamos, <span className="text-k-accent-text">después se programa</span>
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-5 md:flex-col md:gap-4">
                <span
                  aria-hidden
                  className={`w-14 shrink-0 font-k-display text-[4.5rem] font-extrabold italic leading-[0.85] ${
                    index % 2 === 0 ? "text-k-accent-text" : "text-k-ink"
                  }`}
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>{step.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-k-ink-body">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-[65ch] leading-relaxed text-k-ink-body">{STEPS_NOTE}</p>
          <div className="mt-7 flex">
            <ServicesWhatsAppButton label={HERO.whatsAppCta} placement="steps" variant="ink" />
          </div>
        </Section>

        {/* What I do: one big tile for systems, two for apps and web */}
        <Section tone="surface" ariaLabelledby="services-what">
          <SectionHeading id="services-what" title="Qué hago" align="left" />
          <BentoGrid>
            {SERVICES.map((service, index) => (
              <BentoTile
                key={service.title}
                tone={index === 0 ? "ink" : "canvas"}
                className={`flex flex-col gap-6 sm:p-8 ${
                  index === 0 ? "md:col-span-3 md:row-span-2 md:justify-between" : "md:col-span-3"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-12 place-items-center rounded-full ${
                    index === 0 ? "bg-k-accent text-[#141414]" : "bg-k-tile text-k-ink"
                  }`}
                >
                  <HugeiconsIcon icon={service.icon} size={22} strokeWidth={1.8} />
                </span>
                <div>
                  <h3
                    className={
index === 0 ? BIG_TILE_TITLE_CLASS : TILE_TITLE_CLASS
                    }
                  >
                    {service.title}
                  </h3>
                  <p className={`mt-2.5 max-w-[52ch] leading-relaxed ${index === 0 ? "text-lg opacity-80" : "text-k-ink-body"}`}>
                    {service.description}
                  </p>
                </div>
              </BentoTile>
            ))}
          </BentoGrid>
        </Section>

        {/* Own projects */}
        <Section id={PROJECTS_SECTION_ID} ariaLabelledby="services-portfolio">
          <div className="mb-9 grid gap-4 lg:mb-12 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12">
            <h2 id="services-portfolio" className={`${TITLE_CLASS} text-k-ink`}>
              Proyectos <Accent>propios</Accent>
            </h2>
            <blockquote className={LEAD_CLASS}>
              <p>«{PORTFOLIO_INTRO}»</p>
              <footer className="mt-2 text-sm font-semibold text-k-ink-muted">— Marco</footer>
            </blockquote>
          </div>
          <BentoGrid>
            <ProjectTile project={featured} wide />
            {otherProjects.map((project) => (
              <ProjectTile key={project.name} project={project} />
            ))}
          </BentoGrid>
        </Section>

        {/* Kadesh POS: the ready-made option for shops */}
        <Section ariaLabelledby="services-pos" className="pt-0!">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div>
              <h2 id="services-pos" className={`${TITLE_CLASS} text-k-ink`}>
                {POS_SERVICE.title}
              </h2>
              <p className={`${LEAD_CLASS} mt-5`}>{POS_SERVICE.description}</p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2 text-k-ink-body">
                <span>desde</span>
                <span className="font-k-display text-[2.6rem] font-extrabold leading-none tracking-[-0.045em] tabular-nums text-k-ink">
                  {POS_SERVICE.priceFrom}
                </span>
                <span>{POS_SERVICE.pricePeriod}</span>
              </p>
              <p className="mt-2 text-sm text-k-ink-muted">{POS_SERVICE.trialNote}</p>
              <PillButton href={POS_SERVICE.url} external variant="ghost" arrow={false} fullWidthOnPhone className="mt-6">
                {POS_SERVICE.cta}
              </PillButton>
            </div>
            <DeviceFrame
              variant="browser"
              src={POS_SERVICE.image}
              alt={POS_SERVICE.imageAlt}
              width={1200}
              height={750}
              sizes="(min-width: 1280px) 36rem, (min-width: 1024px) 46vw, 92vw"
            />
          </div>
          <ul className="mt-10 grid gap-x-10 gap-y-7 border-t border-k-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {POS_SERVICE.features.map((feature) => (
              <li key={feature.title} className="flex gap-4">
                <IconCircle icon={feature.icon} />
                <div>
                  <h3 className="font-k-display text-[1.1rem] font-bold leading-snug tracking-[-0.02em] text-k-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-k-ink-body">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* Why trust: the terms, on a signed sheet */}
        <Section ariaLabelledby="services-trust">
          <div className="mx-auto max-w-4xl rounded-k-stage border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-10 lg:p-12">
            <h2 id="services-trust" className={`${TITLE_CLASS} text-k-ink`}>
              Por qué confiar
            </h2>
            <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <li key={point.text} className="flex items-center gap-3.5 border-b border-k-line py-4">
                  <IconCircle icon={point.icon} />
                  <span className="font-semibold leading-snug text-k-ink">{point.text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Signature />
            </div>
          </div>
        </Section>

        {/* Packages */}
        <Section ariaLabelledby="services-packages" className="pt-0!">
          <SectionHeading id="services-packages" title="Paquetes" align="left" />
          <div className="grid gap-3 md:grid-cols-3">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.title}
                className="flex flex-col rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-7"
              >
                <h3 className={`${TILE_TITLE_CLASS} text-k-ink`}>{pkg.title}</h3>
                <p className="mt-5 border-b border-k-line pb-6">
                  <span className="block text-sm text-k-ink-muted">desde</span>
                  <span className="font-k-display text-[2.6rem] font-extrabold leading-none tracking-[-0.045em] tabular-nums text-k-ink">
                    {pkg.price}
                  </span>
                  <MonoMeta as="span" className="mt-2 block">
                    {PACKAGES_TAX_LABEL}
                  </MonoMeta>
                </p>
                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 leading-snug text-k-ink-body">
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={18}
                        strokeWidth={2.2}
                        className="mt-0.5 shrink-0 text-k-accent-strong"
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <PillButton href={DIAGNOSIS_HREF} variant="ghost" arrow={false} size="sm" className="mt-7 w-full">
                  Platicar mi proyecto
                </PillButton>
              </article>
            ))}
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-5 rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-7">
              <p>
                <span className="font-k-display text-[1.15rem] font-bold tracking-[-0.02em] text-k-ink">
                  {SUPPORT_PLAN.title}
                </span>{" "}
                <span className="text-k-ink-body">{SUPPORT_PLAN.detail}</span>
              </p>
              <p>
                <span className="text-sm text-k-ink-muted">desde </span>
                <span className="font-k-display text-[2rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-k-ink">
                  {SUPPORT_PLAN.price}
                </span>
                <MonoMeta as="span" className="mt-2 block">
                  {SUPPORT_PLAN.period}
                </MonoMeta>
              </p>
            </div>
            <div className="rounded-k-card bg-k-ink p-6 text-k-on-ink sm:p-7">
              <p className="font-k-display text-[1.15rem] font-bold leading-snug tracking-[-0.02em]">
                {PACKAGES_PAYMENT_NOTE}
              </p>
              <div aria-hidden className="mt-6 flex gap-1.5">
                {PAYMENT_STAGES.map((stage, index) => (
                  <div key={stage.label} style={{ flexGrow: stage.share }} className="min-w-0 basis-0">
                    <div className={`h-2.5 rounded-full ${index === 0 ? "bg-k-accent" : "bg-current opacity-30"}`} />
                    <p className="mt-2.5 font-k-display text-[1.6rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                      {stage.share}%
                    </p>
                    <p className="mt-1 text-[0.8rem] leading-tight opacity-70 sm:text-sm">{stage.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-6 max-w-[65ch] text-k-ink-body">{PACKAGES_NOTE}</p>
        </Section>

        {/* FAQ: same items as the FAQPage JSON-LD (structuredData.ts) */}
        <Section ariaLabelledby="services-faq" className="pt-0!">
          <SectionHeading id="services-faq" title="Preguntas frecuentes" align="left" />
          <FaqAccordion items={FAQS} idPrefix="services" />
        </Section>

        {/* Contact: WhatsApp first, the short form for who prefers to be written to */}
        <Section id={DIAGNOSIS_SECTION_ID} tone="surface" ariaLabelledby="services-form">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
            <div>
              <h2 id="services-form" className={`${TITLE_CLASS} text-k-ink`}>
                {FORM_COPY.title}
              </h2>
              <p className={`${LEAD_CLASS} mt-5`}>{FORM_COPY.subtitle}</p>
              <div className="mt-7 flex flex-col gap-2.5 sm:items-start">
                <ServicesWhatsAppButton label={HERO.whatsAppCta} placement="contact" variant="accent" />
              </div>
              <div className="mt-8 hidden lg:block">
                <Signature />
              </div>
            </div>
            <div className="relative rounded-k-stage border border-k-line bg-k-canvas p-5 sm:p-8">
              <DiagnosisForm />
            </div>
          </div>
        </Section>
      </main>
      <ServicesFooter />
      <StickyContactBar />
    </BrandScope>
  );
}
