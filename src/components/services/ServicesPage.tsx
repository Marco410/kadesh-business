import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Image01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Navigation, Footer } from "kadesh/components/layout";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_ON_DARK_CLASS,
  SECONDARY_CTA_ON_DARK_CLASS,
} from "kadesh/components/home/landing-cta";
import {
  CLOSING,
  DIAGNOSIS_HREF,
  DIAGNOSIS_SECTION_ID,
  FORM_COPY,
  HERO,
  PACKAGES,
  PACKAGES_NOTE,
  PACKAGES_PAYMENT_NOTE,
  PACKAGES_TAX_LABEL,
  SUPPORT_PLAN,
  PORTFOLIO,
  PORTFOLIO_INTRO,
  PROBLEMS,
  PROJECTS_SECTION_ID,
  SERVICES,
  SIGNATURE,
  STEPS,
  TRUST_POINTS,
  type PortfolioProject,
} from "./constants";
import DiagnosisForm from "./DiagnosisForm";
import ServicesFaq from "./ServicesFaq";
import ServicesWhatsAppButton from "./ServicesWhatsAppButton";

/* The page is a signed letter: white sheets over the orange field of the home hero. */
const FIELD =
  "relative overflow-hidden bg-gradient-to-br from-orange-700 via-orange-800 to-orange-900 dark:from-orange-800 dark:via-orange-900 dark:to-[#5c2c0a]";
const SHEET =
  "rounded-2xl bg-white text-[#212121] shadow-[0_24px_48px_-12px_rgba(122,58,15,0.35)] dark:bg-[#1e1e1e] dark:text-white";
const SHEET_ON_CANVAS =
  "rounded-2xl border border-[#e0e0e0] bg-white text-[#212121] shadow-[0_12px_32px_-16px_rgba(231,124,58,0.35)] dark:border-[#3a3a3a] dark:bg-[#1e1e1e] dark:text-white";
const SECONDARY_ON_SHEET =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#d6d6d6] bg-white px-7 text-base font-semibold text-[#212121] transition-colors duration-150 hover:border-orange-400 hover:bg-orange-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 dark:border-[#3a3a3a] dark:bg-transparent dark:text-white dark:hover:bg-white/5";
const H2 = "text-[clamp(1.875rem,3vw,2.25rem)] font-bold leading-[1.2] tracking-tight";
const BODY = "text-base leading-relaxed sm:text-lg";

function Signature({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className={`grid flex-shrink-0 place-items-center rounded-full bg-[#212121] font-bold text-white dark:bg-white dark:text-[#212121] ${
          compact ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm"
        }`}
      >
        {SIGNATURE.initials}
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-bold">{SIGNATURE.name}</span>
        <span className="block text-sm text-[#616161] dark:text-[#b0b0b0]">{SIGNATURE.role}</span>
      </span>
    </div>
  );
}

/** Real screenshots pinned beside the letter (desktop) or tucked under it (phone). */
const PINNED = PORTFOLIO.filter((project) => project.image).slice(0, 2);

function PinnedShots() {
  return (
    <div aria-hidden className="relative hidden h-[440px] lg:block">
      <figure className="absolute right-0 top-0 w-[92%] rotate-[1.5deg] rounded-xl bg-white p-2 shadow-[0_28px_56px_-16px_rgba(0,0,0,0.45)]">
        <Image
          src={PINNED[0].image as string}
          alt=""
          width={960}
          height={518}
          priority
          sizes="560px"
          className="rounded-lg"
        />
        <figcaption className="px-2 pb-1 pt-2 text-xs font-semibold text-[#424242]">
          {PINNED[0].name} · {PINNED[0].urlLabel}
        </figcaption>
      </figure>
      {PINNED[1] ? (
        <figure className="absolute bottom-0 left-0 w-[58%] -rotate-[2.5deg] rounded-xl bg-white p-2 shadow-[0_28px_56px_-16px_rgba(0,0,0,0.5)]">
          <Image
            src={PINNED[1].image as string}
            alt=""
            width={800}
            height={500}
            sizes="340px"
            className="rounded-lg"
          />
          <figcaption className="px-2 pb-1 pt-2 text-xs font-semibold text-[#424242]">
            {PINNED[1].name} · {PINNED[1].urlLabel}
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}

function ProjectCard({ project, wide = false }: { project: PortfolioProject; wide?: boolean }) {
  const external = project.url?.startsWith("http");
  const linkClass =
    "mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-orange-800 underline-offset-4 hover:underline dark:text-orange-400";
  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl ${
        project.pending
          ? "border-2 border-dashed border-orange-300 bg-orange-50/60 dark:border-orange-800 dark:bg-transparent"
          : "border border-[#e0e0e0] bg-white dark:border-[#3a3a3a] dark:bg-[#1e1e1e]"
      } ${wide ? "md:col-span-3 md:grid md:grid-cols-[1.6fr_1fr]" : ""}`}
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden border-b border-[#e0e0e0] bg-[#f8f8f8] dark:border-[#3a3a3a] dark:bg-[#121212] ${
          wide ? "md:aspect-auto md:min-h-[340px] md:border-b-0 md:border-r" : ""
        }`}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            sizes={wide ? "(min-width: 768px) 62vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-[#757575]">
            <HugeiconsIcon icon={Image01Icon} size={28} aria-hidden />
            <span>[PENDIENTE: captura]</span>
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col p-5 sm:p-6 ${wide ? "md:justify-center md:p-10" : ""}`}>
        <h3 className={`font-bold tracking-tight ${wide ? "text-2xl sm:text-3xl" : "text-xl"}`}>{project.name}</h3>
        <p className="mt-2 leading-relaxed text-[#424242] dark:text-[#d6d6d6]">{project.description}</p>
        {project.url && project.urlLabel ? (
          external ? (
            <a href={project.url} target="_blank" rel="noopener" className={linkClass}>
              {project.urlLabel}
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
            </a>
          ) : (
            <Link href={project.url} className={linkClass}>
              {project.urlLabel}
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
            </Link>
          )
        ) : null}
      </div>
    </article>
  );
}

/**
 * Kadesh's custom development services (not Kadesh Negocios). Server-rendered; only the
 * WhatsApp buttons, the FAQ and the form are client components.
 */
export default function ServicesPage() {
  const [featured, ...otherProjects] = PORTFOLIO;

  return (
    <main className="min-h-screen bg-[#f8f8f8] text-[#212121] dark:bg-[#121212] dark:text-white">
      <Navigation overDarkHero />

      {/* 1. The letter */}
      <header className={`${FIELD} pb-14 pt-20 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-32`}>
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,720px)_1fr] lg:gap-12 lg:px-8">
          <div
            className={`${SHEET} p-5 sm:p-10 motion-safe:animate-[services-sheet-settle_700ms_cubic-bezier(0.16,1,0.3,1)_both]`}
          >
            <p className="text-lg text-[#616161] dark:text-[#b0b0b0]">{HERO.greeting}</p>
            <h1 className="mt-2 text-balance text-[clamp(2rem,5vw,3.35rem)] font-bold leading-[1.12] tracking-tight">
              {HERO.title}
            </h1>
            <p className={`mt-4 text-[#424242] dark:text-[#d6d6d6] sm:mt-5 ${BODY}`}>{HERO.subtitle}</p>
            <div className="mt-5 border-t border-[#e0e0e0] pt-4 sm:mt-7 sm:pt-5 dark:border-[#3a3a3a]">
              <Signature />
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap [&>a]:whitespace-nowrap">
              <a href={DIAGNOSIS_HREF} className={PRIMARY_CTA_CLASS}>
                {HERO.primaryCta}
              </a>
              <ServicesWhatsAppButton label={HERO.secondaryCta} placement="hero" className={SECONDARY_ON_SHEET} />
            </div>
          </div>

          <PinnedShots />

          {/* Phone: the proof sits right under the letter. */}
          <a href={`#${PROJECTS_SECTION_ID}`} className="group block lg:hidden">
            <span className="block text-sm font-semibold text-white">{HERO.proofLine}</span>
            <span className="mt-2 grid grid-cols-2 gap-3">
              {PINNED.map((project) => (
                <span key={project.name} className="block overflow-hidden rounded-xl bg-white p-1.5 shadow-lg">
                  <Image
                    src={project.image as string}
                    alt={project.imageAlt}
                    width={400}
                    height={250}
                    sizes="50vw"
                    className="aspect-[16/10] rounded-lg object-cover object-top"
                  />
                  <span className="block px-1 pb-0.5 pt-1.5 text-xs font-semibold text-[#424242]">{project.name}</span>
                </span>
              ))}
            </span>
          </a>
        </div>
      </header>

      {/* 2. Problems: a ruled list, like the notebook it replaces */}
      <section aria-labelledby="services-problems" className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-8">
          <div>
            <h2 id="services-problems" className={H2}>
              ¿Te suena alguno de estos problemas?
            </h2>
            <p className={`mt-4 text-[#424242] dark:text-[#d6d6d6] ${BODY}`}>
              Si te pasa uno, no es falta de orden: es que tu negocio ya creció más que la libreta.
            </p>
          </div>
          <ul className={`${SHEET_ON_CANVAS} divide-y divide-[#e0e0e0] px-5 dark:divide-[#3a3a3a] sm:px-7`}>
            {PROBLEMS.map((problem) => (
              <li key={problem.text} className="flex items-start gap-4 py-4 sm:py-5">
                <HugeiconsIcon
                  icon={problem.icon}
                  size={22}
                  className="mt-0.5 flex-shrink-0 text-orange-700 dark:text-orange-400"
                  aria-hidden
                />
                <span className="text-base font-semibold leading-snug sm:text-lg">{problem.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. What I do: three lines of the same letter */}
      <section aria-labelledby="services-what" className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-8">
          <h2 id="services-what" className={H2}>
            Qué hago
          </h2>
          <ul className={`${SHEET_ON_CANVAS} divide-y divide-[#e0e0e0] px-5 dark:divide-[#3a3a3a] sm:px-7`}>
            {SERVICES.map((service) => (
              <li key={service.title} className="flex items-start gap-4 py-5 sm:py-6">
                <HugeiconsIcon
                  icon={service.icon}
                  size={22}
                  className="mt-1 flex-shrink-0 text-orange-700 dark:text-orange-400"
                  aria-hidden
                />
                <div>
                  <h3 className="text-lg font-bold leading-snug sm:text-xl">{service.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-[#424242] dark:text-[#d6d6d6]">{service.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Own projects */}
      <section
        id={PROJECTS_SECTION_ID}
        aria-labelledby="services-portfolio"
        className="scroll-mt-20 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 grid gap-6 sm:mb-14 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
            <h2 id="services-portfolio" className={H2}>
              Proyectos propios
            </h2>
            <blockquote className={`text-[#424242] dark:text-[#d6d6d6] ${BODY}`}>
              <p>«{PORTFOLIO_INTRO}»</p>
              <footer className="mt-2 text-sm font-semibold text-[#616161] dark:text-[#b0b0b0]">— Marco</footer>
            </blockquote>
          </div>
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            <ProjectCard project={featured} wide />
            {otherProjects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. How I work: the sequence matters, so the steps are numbered */}
      <section aria-labelledby="services-how" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="services-how" className={`${H2} mb-10 sm:mb-14`}>
            Cómo trabajo
          </h2>
          <ol className={`${SHEET_ON_CANVAS} grid gap-8 p-5 sm:p-8 lg:grid-cols-5 lg:gap-6`}>
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex gap-5 lg:flex-col lg:gap-4">
                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute -bottom-8 left-5 top-10 w-px bg-orange-200 dark:bg-orange-900 lg:-right-6 lg:bottom-auto lg:left-10 lg:top-5 lg:h-px lg:w-auto"
                  />
                ) : null}
                <span className="relative grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-[#212121] text-base font-bold text-white ring-4 ring-white dark:bg-white dark:text-[#212121] dark:ring-[#1e1e1e]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold leading-snug">{step.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-[#424242] dark:text-[#d6d6d6]">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Why trust: the terms, signed, on the orange field */}
      <section aria-labelledby="services-trust" className={`${FIELD} py-16 sm:py-24`}>
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className={`${SHEET} p-6 sm:p-10`}>
            <h2 id="services-trust" className={H2}>
              Por qué confiar
            </h2>
            <ul className="mt-7 grid gap-x-10 gap-y-1 sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <li
                  key={point.text}
                  className="flex items-start gap-3 border-b border-[#e0e0e0] py-3.5 dark:border-[#3a3a3a]"
                >
                  <HugeiconsIcon
                    icon={point.icon}
                    size={22}
                    className="mt-0.5 flex-shrink-0 text-orange-700 dark:text-orange-400"
                    aria-hidden
                  />
                  <span className="font-semibold leading-snug">{point.text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Signature compact />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Packages */}
      <section aria-labelledby="services-packages" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="services-packages" className={`${H2} mb-10 sm:mb-14`}>
            Paquetes
          </h2>
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {PACKAGES.map((pkg) => (
              <article key={pkg.title} className={`${SHEET_ON_CANVAS} flex flex-col p-6 sm:p-7`}>
                <h3 className="text-xl font-bold tracking-tight">{pkg.title}</h3>
                <p className="mt-4 border-b border-[#e0e0e0] pb-5 dark:border-[#3a3a3a]">
                  <span className="block text-sm text-[#616161] dark:text-[#b0b0b0]">desde</span>
                  <span className="text-2xl font-bold tracking-tight">{pkg.price}</span>{" "}
                  <span className="text-sm font-semibold text-[#616161] dark:text-[#b0b0b0]">{PACKAGES_TAX_LABEL}</span>
                </p>
                <ul className="mt-5 flex flex-1 flex-col gap-3">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 leading-snug text-[#424242] dark:text-[#d6d6d6]">
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={20}
                        className="mt-0.5 flex-shrink-0 text-orange-700 dark:text-orange-400"
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a href={DIAGNOSIS_HREF} className={`${SECONDARY_ON_SHEET} mt-7 w-full`}>
                  Pedir diagnóstico
                </a>
              </article>
            ))}
          </div>
          <p className={`${SHEET_ON_CANVAS} mt-4 flex flex-col gap-1 px-6 py-5 sm:mt-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-7`}>
            <span>
              <span className="font-bold">{SUPPORT_PLAN.title}</span>{" "}
              <span className="text-[#616161] dark:text-[#b0b0b0]">{SUPPORT_PLAN.detail}</span>
            </span>
            <span className="whitespace-nowrap">
              <span className="text-sm text-[#616161] dark:text-[#b0b0b0]">desde </span>
              <span className="text-xl font-bold tracking-tight">{SUPPORT_PLAN.price}</span>{" "}
              <span className="text-sm font-semibold text-[#616161] dark:text-[#b0b0b0]">{SUPPORT_PLAN.period}</span>
            </span>
          </p>
          <div className="mt-6 space-y-1 text-sm text-[#616161] dark:text-[#b0b0b0] sm:text-base">
            <p>{PACKAGES_NOTE}</p>
            <p>{PACKAGES_PAYMENT_NOTE}</p>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section aria-labelledby="services-faq" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="services-faq" className={`${H2} mb-10 sm:mb-14`}>
            Preguntas frecuentes
          </h2>
          <ServicesFaq />
        </div>
      </section>

      {/* 9. The reply sheet */}
      <section
        id={DIAGNOSIS_SECTION_ID}
        aria-labelledby="services-form"
        className="scroll-mt-16 bg-orange-50 py-16 dark:bg-[#121212] sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:px-8">
          <div>
            <h2 id="services-form" className={H2}>
              {FORM_COPY.title}
            </h2>
            <p className={`mt-4 text-[#424242] dark:text-[#d6d6d6] ${BODY}`}>{FORM_COPY.subtitle}</p>
            <div className="mt-6 hidden lg:block">
              <Signature />
            </div>
          </div>
          <div className={`${SHEET_ON_CANVAS} relative p-5 sm:p-8`}>
            <DiagnosisForm />
          </div>
        </div>
      </section>

      {/* 10. Close */}
      <section aria-labelledby="services-closing" className={`${FIELD} py-16 sm:py-24`}>
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            id="services-closing"
            className="text-balance text-[clamp(2rem,5vw,3.35rem)] font-bold leading-[1.12] tracking-tight text-white"
          >
            {CLOSING.title}
          </h2>
          <p className="mt-4 text-base font-semibold text-orange-100">— Marco</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>a]:whitespace-nowrap">
            <a href={DIAGNOSIS_HREF} className={PRIMARY_CTA_ON_DARK_CLASS}>
              {HERO.primaryCta}
            </a>
            <ServicesWhatsAppButton label={HERO.secondaryCta} placement="closing" className={SECONDARY_CTA_ON_DARK_CLASS} />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
