"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { Accent, ChipGroup, Container, MonoMeta, PillButton, TITLE_CLASS } from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

const WHATSAPP_E164 = "5214439382330";

const WEEKDAYS = [
  { id: "mon", label: "Lunes", fullLabel: "lunes" },
  { id: "tue", label: "Martes", fullLabel: "martes" },
  { id: "wed", label: "Miércoles", fullLabel: "miércoles" },
  { id: "thu", label: "Jueves", fullLabel: "jueves" },
  { id: "fri", label: "Viernes", fullLabel: "viernes" },
] as const;

const TIME_SLOTS = [
  { id: "09:00", label: "9:00 a. m." },
  { id: "09:30", label: "9:30 a. m." },
  { id: "11:30", label: "11:30 a. m." },
  { id: "12:00", label: "12:00 p. m." },
  { id: "15:30", label: "3:30 p. m." },
  { id: "16:00", label: "4:00 p. m." },
  { id: "16:30", label: "4:30 p. m." },
] as const;

type DayId = (typeof WEEKDAYS)[number]["id"];
type TimeId = (typeof TIME_SLOTS)[number]["id"];

function buildWhatsAppUrl(dayFull: string, timeLabel: string) {
  const message = `Hola KADESH!

Quiero agendar una demo de 15 minutos para ver en vivo cómo extraen prospectos reales para mi negocio.

Día preferido: ${dayFull}
Horario: ${timeLabel}

Me gustaría que en la sesión me muestren alrededor de 20 prospectos reales en vivo.

¡Gracias!`;
  const params = new URLSearchParams();
  params.set("text", message);
  return `https://wa.me/${WHATSAPP_E164}?${params.toString()}`;
}

/**
 * Closing block: the trial CTA (merged from FinalCTASection) and the 15-minute demo booking side
 * by side. Day and time are radio chips; the button opens WhatsApp with the message ready.
 * `#agendar-demo` is the target of every "Agendar demo" link.
 */
export default function ScheduleDemoSection() {
  const [dayId, setDayId] = useState<DayId | null>(null);
  const [timeId, setTimeId] = useState<TimeId | null>(null);

  const day = WEEKDAYS.find((d) => d.id === dayId) ?? null;
  const time = TIME_SLOTS.find((t) => t.id === timeId) ?? null;

  return (
    <section id="agendar-demo" aria-labelledby="cierre-title" className="scroll-mt-24 py-6 lg:py-10">
      <Container>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div id="cta-final" className="relative isolate flex flex-col overflow-hidden rounded-k-stage bg-[#141414] p-7 text-[#f4f2ef] sm:p-10 lg:p-12">
            <div
              aria-hidden
              className="absolute -right-1/4 -top-1/3 -z-10 aspect-square w-4/5 bg-[radial-gradient(circle,color-mix(in_srgb,var(--k-accent)_38%,transparent),transparent_65%)]"
            />
            <h2 id="cierre-title" className={`${TITLE_CLASS} text-white`}>
              Tu próxima lista de clientes está a un <Accent onDark>minuto.</Accent>
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-[1.6] text-[#cfccc8]">
              Elige tu ciudad y tu giro. Te regalamos 7 días y 70 créditos para que lo pruebes con prospectos
              reales antes de pagar un peso.
            </p>
            <div className="mt-8 lg:mt-auto lg:pt-10">
              <PillButton href={TRIAL_CTA_HREF} variant="light" fullWidthOnPhone>
                {TRIAL_CTA_LABEL}
              </PillButton>
              <MonoMeta className="mt-4 !text-[#9a9793]">70 créditos incluidos · Sin tarjeta · Sin compromiso</MonoMeta>
            </div>
          </div>

          <div className="rounded-k-stage border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-10 lg:p-12">
            <h3 className="font-k-display text-[1.6rem] font-bold leading-tight tracking-[-0.025em] text-k-ink">
              ¿Prefieres verlo con alguien? Agenda una demo en vivo de 15 min
            </h3>
            <p className="mt-3 leading-relaxed text-k-ink-body">
              Te mostramos cómo extraer en vivo{" "}
              <strong className="font-semibold text-k-ink">unos 20 prospectos reales</strong> para tu negocio
              desde el mapa. Elige día y horario; te llevamos a WhatsApp con el mensaje listo.
            </p>

            <p id="demo-day-label" className="mt-7 text-sm font-medium text-k-ink">
              Día (lunes a viernes)
            </p>
            <ChipGroup
              items={WEEKDAYS.map(({ id, label }) => ({ id, label }))}
              value={dayId}
              onChange={setDayId}
              ariaLabel="Día de la demo"
              idPrefix="demo-day"
              mode="radio"
              layout="wrap"
              className="mt-2.5"
            />

            <p className="mt-6 text-sm font-medium text-k-ink">Horario</p>
            <ChipGroup
              items={TIME_SLOTS.map(({ id, label }) => ({ id, label }))}
              value={timeId}
              onChange={setTimeId}
              ariaLabel="Horario de la demo"
              idPrefix="demo-time"
              mode="radio"
              layout="wrap"
              className="mt-2.5"
            />

            <div className="mt-8 flex flex-col gap-4 border-t border-k-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-k-ink-muted" aria-live="polite">
                {day && time ? (
                  <>
                    <span className="font-medium text-k-ink">Tu elección:</span> {day.fullLabel}, {time.label}
                  </>
                ) : (
                  "Selecciona un día y una hora para continuar."
                )}
              </p>
              {day && time ? (
                <a
                  href={buildWhatsAppUrl(day.fullLabel, time.label)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 font-k-display font-semibold text-[#0b2e17] transition-colors hover:bg-[#3ee07c] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#1a9e4b]"
                >
                  <HugeiconsIcon icon={WhatsappIcon} size={20} aria-hidden />
                  Agendar demo de 15 min
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex h-12 shrink-0 cursor-not-allowed select-none items-center justify-center gap-2 rounded-full bg-k-tile px-6 font-k-display font-semibold text-k-ink-muted"
                >
                  <HugeiconsIcon icon={WhatsappIcon} size={20} aria-hidden />
                  Agendar demo de 15 min
                </span>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
