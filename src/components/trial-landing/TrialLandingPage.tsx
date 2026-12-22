import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Clock01Icon,
  Database01Icon,
  Location01Icon,
  SparklesIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import {
  Accent,
  BigStat,
  BrandScope,
  Container,
  DataChip,
  DeviceFrame,
  DISPLAY_CLASS,
  FaqAccordion,
  LEAD_CLASS,
  MediaStage,
  MonoMeta,
  PillButton,
  Section,
  SectionHeading,
  TITLE_CLASS,
} from "kadesh/components/brand";
import AiDigestCard from "kadesh/components/home/AiDigestCard";
import DemoPlayer from "kadesh/components/home/interactive-demo/DemoPlayer";
import { HOME_SHOTS } from "kadesh/components/home/images";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";
import {
  MIN_COMPANIES_TO_SHOW,
  fetchLandingStats,
  roundDownForDisplay,
} from "kadesh/components/home/landing-stats";
import { HERO_TESTIMONIAL } from "kadesh/components/home/testimonials";
import { KADESH_URIM_AI_NAME } from "kadesh/components/profile/ai/constants";
import { KADESH_SUPPORT, buildSupportWhatsAppUrl } from "kadesh/constants/support";
import { Routes } from "kadesh/core/routes";
import {
  TRIAL_CLOSE_PERKS,
  TRIAL_DEMO_WHATSAPP_MESSAGE,
  TRIAL_FAQ,
  TRIAL_HEADLINES,
  TRIAL_HERO_PERKS,
  TRIAL_LEAD_FIELDS,
  TRIAL_PAINS,
  TRIAL_PRICE_COPY,
  TRIAL_STEPS,
  type TrialAngle,
} from "kadesh/components/trial-landing/constants";
import StickyTrialBar from "kadesh/components/trial-landing/StickyTrialBar";
import TrialTestimonials from "kadesh/components/trial-landing/TrialTestimonials";

const HERO_ID = "prueba-hero";

/** Splits off the last word so it can carry the serif accent; the headline text stays the same. */
function splitLastWord(text: string): [string, string] {
  const index = text.lastIndexOf(" ");
  return index === -1 ? ["", text] : [text.slice(0, index + 1), text.slice(index + 1)];
}

/**
 * Ad landing (brand v2): no menu and no links to other products, one action (create the account).
 * The WhatsApp demo stays as a secondary link in the closing band. Server Component; only the
 * interactive demo, the FAQ and the phone bar are client. The chips settling on the hero stage
 * (`k-chip-in`) are the page's one authored motion, as on the home.
 */
export default async function TrialLandingPage({ angle }: { angle: TrialAngle }) {
  const stats = await fetchLandingStats();
  const companies =
    stats && stats.companies >= MIN_COMPANIES_TO_SHOW ? roundDownForDisplay(stats.companies) : null;
  const [headlineHead, headlineLast] = splitLastWord(TRIAL_HEADLINES[angle]);
  const shot = HOME_SHOTS.extraction;
  const leadShot = HOME_SHOTS.leadDetail;

  return (
    <BrandScope product="negocios">
      <main className="min-h-screen pb-24 sm:pb-0">
        {/* 1. Hero, with the minimal header: logo and log in only. */}
        <header id={HERO_ID} className="pb-10 pt-5 lg:pb-14 lg:pt-6">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <span className="flex shrink-0 items-center gap-2">
                <Image
                  src="/logo.png"
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 object-contain invert dark:invert-0"
                  priority
                />
                <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">
                  Kadesh
                </span>
              </span>
              <p className="text-right text-sm text-k-ink-body">
                ¿Ya tienes cuenta?{" "}
                <Link
                  href={Routes.auth.login}
                  className="font-semibold text-k-ink underline decoration-k-line decoration-2 underline-offset-4 hover:decoration-k-ink"
                >
                  Inicia sesión
                </Link>
              </p>
            </div>

            <div className="mt-10 grid gap-9 lg:mt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
              <div>
                <h1 className={`${DISPLAY_CLASS} text-k-ink`}>
                  {headlineHead}
                  <Accent>{headlineLast}</Accent>
                </h1>
                <p className={`${LEAD_CLASS} mt-5.5`}>
                  Eliges el giro y la zona en un mapa. Kadesh te entrega negocios reales de Google Maps con
                  su teléfono, listos para llamar o mandar WhatsApp.
                </p>
                <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone className="mt-7">
                  {TRIAL_CTA_LABEL}
                </PillButton>
                <MonoMeta className="mt-4.5">{TRIAL_HERO_PERKS.join(" · ")}</MonoMeta>

                <div className="mt-7 max-w-[52ch] space-y-2 border-t border-k-line pt-5 text-[0.95rem] leading-relaxed text-k-ink-body">
                  {companies ? (
                    <p>
                      <strong className="font-k-display font-bold tabular-nums text-k-ink">
                        {companies.toLocaleString("es-MX")}+
                      </strong>{" "}
                      empresas ya prospectan con Kadesh
                    </p>
                  ) : null}
                  <p>
                    <b className="font-k-display font-semibold text-k-ink">«{HERO_TESTIMONIAL.quote}»</b> —{" "}
                    {HERO_TESTIMONIAL.name}
                  </p>
                </div>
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
                  icon={Location01Icon}
                  iconTone="ink"
                  value="Radio de 5 km"
                  label="Tú eliges el punto en el mapa"
                  className="k-chip-in absolute left-3.5 top-3.5 sm:left-6.5 sm:top-5.5"
                />
                <DataChip
                  icon={Database01Icon}
                  value="Google Maps e INEGI"
                  label="Negocios con teléfono"
                  className="k-chip-in absolute bottom-4 right-3.5 [--k-chip-delay:160ms] sm:bottom-5.5 sm:right-6.5"
                />
                <DataChip
                  icon={Clock01Icon}
                  value="< 1 minuto"
                  label="Por búsqueda"
                  className="k-chip-in absolute bottom-5.5 left-6.5 hidden [--k-chip-delay:320ms] sm:flex"
                />
              </MediaStage>
            </div>
          </Container>
        </header>

        {/* 2. Pain */}
        <Section id="el-problema" ariaLabelledby="prueba-dolor-title">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <h2 id="prueba-dolor-title" className={`${TITLE_CLASS} text-k-ink`}>
              Si vendes a negocios, esto te <Accent>suena</Accent>
            </h2>
            <div>
              <ul className="border-b border-k-line">
                {TRIAL_PAINS.map((pain) => (
                  <li key={pain} className="flex gap-4 border-t border-k-line py-5">
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-k-tile text-k-ink"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
                    </span>
                    <span className="self-center text-lg leading-[1.55] text-k-ink-body">{pain}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-7 font-k-display text-[1.35rem] font-semibold leading-[1.3] tracking-[-0.02em] text-k-ink text-balance">
                Cada día que tu equipo arma listas a mano es un día que no está vendiendo.
              </p>
            </div>
          </div>
        </Section>

        {/* 3. How it works */}
        <Section id="como-funciona" tone="surface" ariaLabelledby="prueba-pasos-title">
          <SectionHeading
            id="prueba-pasos-title"
            title={
              <>
                Tu primera lista en 3 <Accent>pasos</Accent>
              </>
            }
            align="left"
          />
          <ol className="mb-8 grid gap-x-6 gap-y-6 border-t border-k-line pt-6 sm:grid-cols-3 lg:mb-10">
            {TRIAL_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="pt-1 font-k-mono text-[0.78rem] tabular-nums text-k-accent-strong">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-k-display text-[1.1rem] font-semibold leading-snug tracking-[-0.015em] text-k-ink">
                    {step.title}
                  </p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-k-ink-body">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <DemoPlayer />
          <div className="mt-9 flex justify-center">
            <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone>
              Probarlo ahora gratis
            </PillButton>
          </div>
        </Section>

        {/* 4. What each lead brings */}
        <Section id="que-recibes" ariaLabelledby="prueba-campos-title">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14">
            <div>
              <h2 id="prueba-campos-title" className={`${TITLE_CLASS} text-k-ink`}>
                Teléfono, dirección y reseñas, del día de <Accent>hoy</Accent>
              </h2>
              <ul className="mt-8 space-y-4">
                {TRIAL_LEAD_FIELDS.map((field) => (
                  <li key={field.label} className="flex gap-3.5">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-k-ink text-k-on-ink"
                    >
                      <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2.2} />
                    </span>
                    <span className="text-[1.02rem] leading-relaxed text-k-ink-body">
                      <strong className="font-semibold text-k-ink">{field.label}:</strong> {field.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <DeviceFrame
              variant="browser"
              src={leadShot.src}
              alt={leadShot.alt}
              width={leadShot.width}
              height={leadShot.height}
              sizes="(min-width: 1280px) 40rem, (min-width: 1024px) 50vw, 92vw"
            />
          </div>
        </Section>

        {/* 5. More than a list: CRM and Kadesh AI (keeps its violet, as on the home). */}
        <section id="mas-que-una-lista" aria-labelledby="prueba-crm-title" className="scroll-mt-24 py-6 lg:py-10">
          <Container>
            <div className="relative isolate overflow-hidden rounded-k-stage bg-[#f3eefc] px-5.5 py-12 dark:bg-[#120f1c] sm:px-10 lg:px-16 lg:py-18">
              <div
                aria-hidden
                className="absolute -left-24 top-0 -z-10 size-96 rounded-full opacity-60 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, color-mix(in srgb, var(--ai-urim-purple) 45%, transparent), transparent 70%)",
                }}
              />
              <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
                <div>
                  <h2 id="prueba-crm-title" className={`${TITLE_CLASS} text-k-ink`}>
                    Del primer contacto al cierre, en un solo lugar
                  </h2>
                  <p className={`${LEAD_CLASS} mt-5`}>
                    Los prospectos no se quedan en un Excel. Entran a un CRM donde registras llamadas,
                    programas seguimientos, mandas cotizaciones y ves qué vendedor está cerrando.
                  </p>
                  <p className="mt-7 flex max-w-[56ch] gap-3.5 border-t border-[#6d28d9]/20 pt-6 leading-relaxed text-k-ink-body dark:border-[#c4b5fd]/20">
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full text-white"
                      style={{ background: "linear-gradient(135deg, var(--ai-urim-purple), var(--ai-urim-blue))" }}
                    >
                      <HugeiconsIcon icon={SparklesIcon} size={17} />
                    </span>
                    <span>
                      <strong className="font-semibold text-k-ink">{KADESH_URIM_AI_NAME}</strong> revisa tu CRM
                      cada mañana y te propone 3 pasos: a quién llamar, qué cotización empujar y qué seguimiento
                      no puede esperar. Incluido en todos los planes.
                    </span>
                  </p>
                </div>
                <AiDigestCard />
              </div>
            </div>
          </Container>
        </section>

        {/* 6. Testimonials */}
        <TrialTestimonials />

        {/* 7. Price */}
        <Section id="precio" ariaLabelledby="prueba-precio-title">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <div>
              <h2 id="prueba-precio-title" className={`${TITLE_CLASS} text-k-ink`}>
                Empieza gratis. Paga solo si te <Accent>sirve.</Accent>
              </h2>
              <p className={`${LEAD_CLASS} mt-5`}>{TRIAL_PRICE_COPY}</p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone>
                  {TRIAL_CTA_LABEL}
                </PillButton>
                <Link
                  href={Routes.precios}
                  className="text-center text-sm font-semibold text-k-accent-strong underline underline-offset-4 sm:text-left"
                >
                  Ver todos los planes
                </Link>
              </div>
            </div>
            <div className="rounded-k-card border border-k-line bg-k-surface p-7 shadow-k-soft sm:p-9">
              <BigStat value="70" label={<MonoMeta>Créditos incluidos · 7 días · Sin tarjeta</MonoMeta>} />
            </div>
          </div>
        </Section>

        {/* 8. FAQ: objections only, as backup. */}
        <Section id="preguntas-frecuentes" tone="surface" ariaLabelledby="prueba-faq-title">
          <SectionHeading id="prueba-faq-title" title="Preguntas frecuentes" align="left" />
          <FaqAccordion items={TRIAL_FAQ} idPrefix="prueba" />
        </Section>

        {/* 9. Closing band */}
        <section id="empieza" aria-labelledby="prueba-cierre-title" className="scroll-mt-24 py-6 lg:py-10">
          <Container>
            <div className="relative isolate overflow-hidden rounded-k-stage bg-[#141414] px-6 py-14 text-center text-[#f4f2ef] sm:px-10 lg:py-20">
              <div
                aria-hidden
                className="absolute -right-1/4 -top-1/2 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
              />
              <h2 id="prueba-cierre-title" className={`${TITLE_CLASS} mx-auto max-w-[18ch] text-white`}>
                Tu próxima lista de clientes está a un <Accent onDark>minuto</Accent>
              </h2>
              <p className="mx-auto mt-5 max-w-[52ch] text-lg leading-[1.6] text-[#cfccc8]">
                Elige tu ciudad y tu giro. Te regalamos 7 días y 70 créditos para que lo pruebes con prospectos
                reales antes de pagar un peso.
              </p>
              <div className="mt-8 flex justify-center">
                <PillButton href={TRIAL_CTA_HREF} variant="light" fullWidthOnPhone>
                  {TRIAL_CTA_LABEL}
                </PillButton>
              </div>
              <MonoMeta className="mt-4 !text-[#9a9793]">{TRIAL_CLOSE_PERKS.join(" · ")}</MonoMeta>
              <p className="mx-auto mt-8 max-w-[52ch] border-t border-white/15 pt-6 text-[0.95rem] text-[#cfccc8]">
                ¿Prefieres verlo con alguien?{" "}
                <a
                  href={buildSupportWhatsAppUrl(TRIAL_DEMO_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                >
                  Escríbenos por WhatsApp y te hacemos una demo de 15 min
                </a>
              </p>
            </div>
          </Container>
        </section>

        {/* Minimal footer */}
        <footer className="py-8">
          <Container>
            <p className="border-t border-k-line pt-6 text-center text-sm text-k-ink-muted">
              © {new Date().getFullYear()} Kadesh ·{" "}
              <Link href={Routes.terms} className="hover:text-k-ink">
                Términos
              </Link>{" "}
              ·{" "}
              <Link href={Routes.privacy} className="hover:text-k-ink">
                Privacidad
              </Link>{" "}
              ·{" "}
              <a href={`mailto:${KADESH_SUPPORT.email}`} className="hover:text-k-ink">
                {KADESH_SUPPORT.email}
              </a>
            </p>
          </Container>
        </footer>
      </main>

      <StickyTrialBar heroId={HERO_ID} />
    </BrandScope>
  );
}
