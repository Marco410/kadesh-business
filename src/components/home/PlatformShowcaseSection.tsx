"use client";

import { useState } from "react";
import {
  Calendar03Icon,
  FileAttachmentIcon,
  Folder01Icon,
  Invoice01Icon,
  KanbanIcon,
  Location01Icon,
  Share01Icon,
  UserMultiple02Icon,
  UserAccountIcon,
} from "@hugeicons/core-free-icons";
import {
  Accent,
  ChipGroup,
  chipPanelProps,
  DeviceFrame,
  Section,
  SectionHeading,
  TILE_TITLE_CLASS,
} from "kadesh/components/brand";
import { getHomeShot, type HomeShot, type HomeShotKey } from "kadesh/components/home/images";

type Feature = {
  id: string;
  icon: typeof Location01Icon;
  title: string;
  headline: string;
  description: string;
  shot: HomeShotKey;
};

const FEATURES: Feature[] = [
  {
    id: "geo",
    icon: Location01Icon,
    title: "Extracción GEO",
    headline: "Encuentra negocios en el mapa por categoría y radio",
    description:
      "Elige ciudad, giro, radio y fuente. Kadesh extrae prospectos reales de Google Maps o INEGI en segundos y los guarda en tu CRM.",
    shot: "extraction",
  },
  {
    id: "crm",
    icon: KanbanIcon,
    title: "CRM de clientes",
    headline: "Gestiona miles de leads con pipeline visual",
    description:
      "Filtra por ciudad, categoría, estado del pipeline y vendedor. Asigna leads, exporta a Excel y nunca pierdas una oportunidad.",
    shot: "crmClients",
  },
  {
    id: "lead",
    icon: UserAccountIcon,
    title: "Ficha del cliente",
    headline: "Cada negocio con su historia completa",
    description:
      "Teléfono, dirección, rating, etapa del pipeline, actividades y cotizaciones del cliente en una sola ficha.",
    shot: "leadDetail",
  },
  {
    id: "sellers",
    icon: UserMultiple02Icon,
    title: "Vendedores",
    headline: "Controla tu equipo de ventas y sus comisiones",
    description:
      "Agrega vendedores, asigna leads automáticamente y mide rendimiento: leads asignados, propuestas, seguimientos y comisiones.",
    shot: "sellers",
  },
  {
    id: "calendar",
    icon: Calendar03Icon,
    title: "Calendario",
    headline: "Calendario de actividades, propuestas y seguimientos",
    description:
      "Vista mensual con código de colores. Programa llamadas, reuniones y recordatorios para que nada se escape del funnel.",
    shot: "calendar",
  },
  {
    id: "projects",
    icon: FileAttachmentIcon,
    title: "Proyectos",
    headline: "Gestiona proyectos vinculados a cada cliente",
    description:
      "Crea campañas, desarrollos o servicios por lead. Controla estados, responsables y fechas desde un panel centralizado.",
    shot: "projects",
  },
  {
    id: "quotes",
    icon: Invoice01Icon,
    title: "Cotizaciones",
    headline: "Genera cotizaciones profesionales en PDF",
    description:
      "Crea, envía y da seguimiento a cotizaciones con folio, IVA, descuentos y firmas. Comparte un enlace directo con tu cliente para que la vea en el navegador, sin descargar nada.",
    shot: "quotes",
  },
  {
    id: "files",
    icon: Folder01Icon,
    title: "Archivos",
    headline: "Comparte scripts y procesos con tu equipo",
    description:
      "Sube PDFs, documentos e imágenes. Organiza speech de venta, procesos de cierre y material de capacitación para todo el equipo.",
    shot: "files",
  },
  {
    id: "workspaces",
    icon: KanbanIcon,
    title: "Espacios de trabajo",
    headline: "Tableros Kanban por equipo o cliente",
    description:
      "Organiza tareas, actividades y propuestas en columnas Por hacer, En progreso y Completado. Ideal para agencias con varios clientes.",
    shot: "workspaces",
  },
  {
    id: "referrals",
    icon: Share01Icon,
    title: "Referidos",
    headline: "Gana comisiones recomendando Kadesh",
    description:
      "Comparte tu enlace, rastrea conversiones y recibe pagos recurrentes por cada negocio que se suscriba con tu código.",
    shot: "referrals",
  },
];

/** Only features with a real screenshot are shown: no tab without its image. */
const AVAILABLE = FEATURES.flatMap((feature) => {
  const image = getHomeShot(feature.shot);
  return image ? [{ ...feature, image }] : [];
}) satisfies (Feature & { image: HomeShot })[];
const ID_PREFIX = "platform";

/**
 * The rest of the platform: ink-selected chips switch a real screenshot of each module.
 * Copy is the same as before the redesign; the images are now real captures (see images.ts).
 */
export default function PlatformShowcaseSection() {
  const [activeId, setActiveId] = useState(AVAILABLE[0].id);
  const active = AVAILABLE.find((feature) => feature.id === activeId) ?? AVAILABLE[0];
  const shot = active.image;

  return (
    <Section id="plataforma" ariaLabelledby="plataforma-title">
      <SectionHeading
        id="plataforma-title"
        title={
          <>
            Del primer contacto al cobro de comisiones, sin pagar 5 <Accent>herramientas.</Accent>
          </>
        }
        lead="Más que extracción: tu operación comercial completa. Pipeline, calendario, cotizaciones, vendedores y archivos en el mismo lugar donde caen tus prospectos."
      />

      <ChipGroup
        items={AVAILABLE.map(({ id, title, icon }) => ({ id, label: title, icon }))}
        value={active.id}
        onChange={setActiveId}
        ariaLabel="Módulos de la plataforma"
        idPrefix={ID_PREFIX}
      />

      <div
        {...chipPanelProps(ID_PREFIX, active.id)}
        className="mt-6 grid gap-6 rounded-k-stage bg-k-tile p-3 focus-visible:outline-2 focus-visible:outline-k-accent-strong sm:p-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)] lg:items-center lg:gap-10 lg:p-6"
      >
        <div className="px-2 pt-2 lg:px-4 lg:pt-0">
          <h3 className={`${TILE_TITLE_CLASS} text-k-ink lg:text-[1.6rem]`}>{active.headline}</h3>
          <p className="mt-3 leading-relaxed text-k-ink-body">{active.description}</p>
        </div>
        <DeviceFrame
          key={active.id}
          variant="browser"
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes="(min-width: 1024px) 52rem, 94vw"
        />
      </div>
    </Section>
  );
}
