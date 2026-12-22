"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import {
  Accent,
  BigStat,
  ChipGroup,
  chipPanelProps,
  MonoMeta,
  PillButton,
  Section,
  SectionHeading,
  TILE_TITLE_CLASS,
} from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

const PERSONAS = [
  {
    id: "agencia",
    label: "Agencia",
    title: "Escala la captación de clientes para tus cuentas",
    benefits: [
      "Asigna leads a vendedores y controla comisiones automáticamente",
      "Gestiona múltiples clientes con espacios de trabajo y proyectos",
      "Ofrece prospección B2B como servicio diferenciador",
      "Ahorra semanas de trabajo manual en cada campaña",
    ],
  },
  {
    id: "freelance",
    label: "Freelance",
    title: "Encuentra clientes que necesitan tus servicios",
    benefits: [
      "Listas de negocios reales por zona y categoría en minutos",
      "CRM integrado para seguir cada oportunidad sin Excel",
      "Calendario de seguimientos para no perder ningún contacto",
      "Cotizaciones profesionales listas para enviar",
    ],
  },
  {
    id: "ventas",
    label: "Equipo de ventas",
    title: "Llena tu pipeline sin depender de marketing",
    benefits: [
      "500+ leads nuevos cada mes con tu plan",
      "Pipeline visual: Contactado, En propuesta, Cerrado",
      "Datos con teléfono y rating para priorizar llamadas",
      "Exporta a Excel y comparte con tu equipo",
    ],
  },
  {
    id: "consultor",
    label: "Consultor / Servicios",
    title: "Prospecta negocios locales de forma masiva",
    benefits: [
      "Busca clínicas, restaurantes, abogados o cualquier giro",
      "Filtra por ciudad, estado y oportunidad (rating)",
      "Registra actividades y propuestas por cada lead",
      "Un solo cliente nuevo puede pagar meses de suscripción",
    ],
  },
] as const;

type PersonaId = (typeof PERSONAS)[number]["id"];

const GROWTH_STEPS = [
  { month: "Mes 1", count: "500 negocios nuevos", detail: "Tu cuota mensual se activa" },
  { month: "Mes 2", count: "500 negocios más", detail: "Sin duplicados, solo leads frescos" },
  { month: "Mes 6", count: "+3,000 prospectos", detail: "Base sólida para tu equipo" },
] as const;

const ID_PREFIX = "persona";

/**
 * Who it is for (persona chips) next to how the base grows each month (merged from
 * GrowthValueSection): the persona says what you get, the ink tile says how much.
 */
export default function PersonaBenefitsSection() {
  const [activeId, setActiveId] = useState<PersonaId>("agencia");
  const active = PERSONAS.find((persona) => persona.id === activeId) ?? PERSONAS[0];

  return (
    <Section id="para-quien" ariaLabelledby="para-quien-title">
      <SectionHeading
        id="para-quien-title"
        title={
          <>
            Cuéntanos quién eres y te decimos qué <Accent>necesitas.</Accent>
          </>
        }
        lead="Kadesh se adapta a agencias, freelancers, equipos de ventas y consultores B2B."
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 rounded-k-card border border-k-line bg-k-surface p-4 shadow-k-soft sm:p-6">
          <ChipGroup
            items={PERSONAS.map(({ id, label }) => ({ id, label }))}
            value={active.id}
            onChange={setActiveId}
            ariaLabel="Tipo de negocio"
            idPrefix={ID_PREFIX}
          />
          <div {...chipPanelProps(ID_PREFIX, active.id)} className="px-1 pb-1 pt-7 focus-visible:outline-none">
            <h3 className={`${TILE_TITLE_CLASS} text-k-ink lg:text-[1.6rem]`}>{active.title}</h3>
            <ul className="mt-5 space-y-3.5">
              {active.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 leading-relaxed text-k-ink-body">
                  <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-k-ink text-k-on-ink">
                    <HugeiconsIcon icon={Tick02Icon} size={13} strokeWidth={2.4} />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
            <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone className="mt-8">
              {TRIAL_CTA_LABEL}
            </PillButton>
          </div>
        </div>

        <article id="crece-con-kadesh" className="flex min-w-0 flex-col rounded-k-card bg-k-ink p-6 text-k-on-ink sm:p-8">
          <BigStat
            value="500"
            tone="onInk"
            label={
              <p className="font-k-display text-[1.2rem] font-semibold leading-snug tracking-[-0.02em]">
                negocios nuevos cada mes con Pro, sin repetidos
              </p>
            }
          />
          <p className="mt-3 leading-relaxed opacity-75">
            <strong className="font-semibold opacity-100">¿Cuántos leads nuevos obtengo cada mes?</strong> La
            cuota se renueva sola y el sistema evita duplicados: a los seis meses puedes acumular más de
            3,000 prospectos distintos.
          </p>
          <ol className="mt-7 border-t border-[color-mix(in_srgb,var(--k-on-ink)_16%,transparent)] lg:mt-auto">
            {GROWTH_STEPS.map((step) => (
              <li
                key={step.month}
                className="grid grid-cols-[4.5rem_1fr] gap-3 border-b border-[color-mix(in_srgb,var(--k-on-ink)_16%,transparent)] py-3"
              >
                <MonoMeta as="span" className="pt-0.5 !text-[color-mix(in_srgb,var(--k-on-ink)_60%,transparent)]">
                  {step.month}
                </MonoMeta>
                <span>
                  <b className="block font-k-display font-semibold">{step.count}</b>
                  <span className="text-[0.88rem] opacity-70">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[0.95rem] leading-relaxed opacity-75">
            Si contactas solo el 5% son 25 negocios al mes, y un cliente nuevo puede cubrir muchas veces el
            costo del plan.
          </p>
        </article>
      </div>
    </Section>
  );
}
