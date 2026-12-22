"use client";

import type { ReactNode } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import Reveal from "./Reveal";
import { ToneIcon } from "./ToneIcon";
import type { AppTone } from "./tones";

/**
 * Encabezado de cada vista: eyebrow (fecha o grupo, en mono como el sitio), título grande en
 * Inter Tight, descripción y acciones.
 * Con `icon` y `tone` (opcionales), el título lleva el cuadro teñido de la sección (capa de color).
 * El `h1` recibe el foco al cambiar de sección (`data-app-title`).
 */
export default function AppPageHeader({
  eyebrow,
  title,
  description,
  actions,
  icon,
  tone,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: IconSvgElement;
  tone?: AppTone;
}) {
  const heading = (
    <h1
      tabIndex={-1}
      data-app-title=""
      className="font-k-display text-[clamp(2rem,1.4rem+2.4vw,2.85rem)] font-extrabold leading-none tracking-[-0.035em] text-dash-ink focus:outline-none"
    >
      {title}
    </h1>
  );
  return (
    <Reveal as="header" className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2.5 font-k-mono text-[0.7rem] uppercase tracking-[0.08em] text-dash-muted">{eyebrow}</p>
        ) : null}
        {icon && tone ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <ToneIcon icon={icon} tone={tone} size="page" />
            {heading}
          </div>
        ) : (
          heading
        )}
        {description ? (
          <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-dash-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </Reveal>
  );
}
