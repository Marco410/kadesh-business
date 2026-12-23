import {
  Agreement01Icon,
  BarCode01Icon,
  ChartLineData01Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  DashboardSquare01Icon,
  Globe02Icon,
  Invoice01Icon,
  Invoice03Icon,
  MortarboardIcon,
  PackageIcon,
  SmartPhone01Icon,
  UserMultipleIcon,
  UserShield01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { buildSupportWhatsAppUrl, KADESH_SUPPORT } from "kadesh/constants/support";

/**
 * Copy of the /servicios page. Every `[PENDIENTE: …]` is a real fact Marco still has to fill in:
 * they show on the page on purpose, so none goes live unnoticed. Never invent clients,
 * testimonials, numbers or cases here, and never name projects under NDA.
 */

export const SERVICES_WHATSAPP_MESSAGE =
  "Hola Marco, vi tu página de servicios y quiero platicar sobre un sistema para mi negocio";

export const SERVICES_WHATSAPP_URL = buildSupportWhatsAppUrl(SERVICES_WHATSAPP_MESSAGE);

/** No phone number on purpose: Marco only takes WhatsApp messages, not calls. */
export const SERVICES_CONTACT = {
  email: KADESH_SUPPORT.email,
} as const;

export const TOP_ID = "inicio";
export const HERO_CTA_ID = "contacto-rapido";

/** Id of the form section; the "diagnóstico" buttons scroll to it. */
export const DIAGNOSIS_SECTION_ID = "diagnostico";
export const DIAGNOSIS_HREF = `#${DIAGNOSIS_SECTION_ID}`;

export const SERVICES_SEO = {
  title: "Desarrollo de sistemas, apps y páginas web en Morelia | Kadesh",
  description:
    "Sistemas a la medida, apps Android e iOS y páginas web para negocios. Diagnóstico gratis, factura, contrato y soporte. Morelia y todo México.",
  ogImage: "/images/servicios/og-servicios.png",
} as const;

/** The page is written as a signed letter from Marco. No photo, by his decision (PRODUCT.md). */
export const SIGNATURE = {
  initials: "MC",
  name: "Ing. Marco Castañeda",
  role: "Fundador de Kadesh · Morelia",
  linkedinUrl: "https://www.linkedin.com/in/marco-casta%C3%B1eda-pascual/",
} as const;

export const PROJECTS_SECTION_ID = "proyectos";

/** Same headline and promise as the Facebook ad: change them together. */
export const HERO = {
  greeting: "Hola, soy Marco.",
  title: "Convierto el proceso que hoy llevas en libreta, Excel o WhatsApp en un sistema propio.",
  subtitle:
    "No necesitas saber de tecnología. En 30 minutos vemos juntos qué te conviene, y esa plática no cuesta.",
  whatsAppCta: "Escríbeme por WhatsApp",
  formCta: "O déjame tus datos y yo te escribo",
} as const;

/** The ad's text, told as the letter. */
export const LETTER = {
  title: "Funciona, hasta que se pierde un pedido.",
  paragraphs: [
    "En casi todos los negocios hay algo que se lleva en una libreta, en un Excel o en un grupo de WhatsApp: las visitas del técnico, los pedidos, las entregas, las citas, el inventario, quién debe.",
    "Y funciona, hasta que se pierde un pedido, el técnico llega a donde no era o la única persona que le entiende al archivo no fue a trabajar.",
    "A eso me dedico: veo cómo trabajan hoy y convierto ese proceso en un sistema propio, hecho para tu negocio y que se queda contigo.",
  ],
} as const;

/** The tags of the ad. Each one opens WhatsApp with its message already written. */
export const ONE_PLACE = {
  title: "Todo eso, en un solo lugar",
  subtitle: "Armado para lo que hace tu negocio.",
  prompt: "¿Qué llevas hoy a mano? Tócalo y te abre WhatsApp con el mensaje listo.",
  needs: [
    { label: "Soporte técnico", topic: "las visitas de soporte técnico" },
    { label: "Alimentos", topic: "mi negocio de alimentos" },
    { label: "Entregas", topic: "las entregas" },
    { label: "Pedidos", topic: "los pedidos" },
    { label: "Citas", topic: "las citas" },
    { label: "Inventario", topic: "el inventario" },
    { label: "Cobranza", topic: "la cobranza" },
    { label: "Otra cosa", topic: "algo que hoy llevamos a mano" },
  ],
} as const;

export function needWhatsAppUrl(topic: string): string {
  return buildSupportWhatsAppUrl(`Hola Marco, vi tu página de servicios. Quiero un sistema para ${topic} y me interesa la plática de 30 minutos.`);
}

export const SERVICES = [
  {
    icon: DashboardSquare01Icon,
    title: "Sistemas a la medida",
    description:
      "Paneles, control de inventario, tickets, citas, clientes y reportes, con usuarios y permisos para cada persona de tu equipo.",
  },
  {
    icon: SmartPhone01Icon,
    title: "Apps móviles",
    description: "Para Android y iOS, publicadas en las tiendas y con notificaciones para tus clientes o tu equipo.",
  },
  {
    icon: Globe02Icon,
    title: "Páginas web y tiendas en línea",
    description: "Rápidas, que aparezcan en Google y con pagos en línea.",
  },
] as const;

export type PortfolioProject = {
  name: string;
  description: string;
  url: string | null;
  urlLabel: string | null;
  /** Under `public/`. `null` = no screenshot yet (shows a placeholder). */
  image: string | null;
  imageAlt: string;
  /** Placeholder card for a project Marco has not confirmed yet. */
  pending?: boolean;
};

export const PORTFOLIO_INTRO =
  "Estos sistemas los construí y los opero yo. Son la mejor prueba de lo que puedo hacer por tu negocio.";

/**
 * The first project is the wide featured card. Kadesh Negocios is left out on purpose: this page
 * must not be confused with it (Marco, 2026-12-23).
 */
export const PORTFOLIO: PortfolioProject[] = [
  {
    name: "Kadesh Pet",
    description:
      "Plataforma para reportar y encontrar mascotas perdidas, con mapa de veterinarias, tienda y app Android en Google Play.",
    url: "https://pet.kadesh.com.mx",
    urlLabel: "pet.kadesh.com.mx",
    image: "/images/servicios/kadesh-pet.webp",
    imageAlt: "Página de inicio de Kadesh Pet para reportar mascotas perdidas, con mapa de reportes y veterinarias",
  },
  {
    name: "Kadesh Food",
    description:
      "Punto de venta para restaurantes con pantalla de cocina, menú QR, inventario y modo sin conexión.",
    url: "https://food.kadesh.com.mx",
    urlLabel: "food.kadesh.com.mx",
    image: "/images/servicios/kadesh-food.webp",
    imageAlt: "Página de inicio de Kadesh Food, software para restaurantes con punto de venta, cocina e inventario",
  },
  {
    name: "Kadesh POS",
    description: "Punto de venta para tiendas y negocios con mostrador, con inventario, corte de caja y reportes.",
    url: "https://pos.kadesh.com.mx",
    urlLabel: "pos.kadesh.com.mx",
    image: "/images/servicios/kadesh-pos-home.webp",
    imageAlt: "Página de inicio de Kadesh POS, punto de venta para negocios con mostrador",
  },
];

/**
 * Kadesh POS: the ready-made option for shops, sold as a monthly plan and not as a project.
 * Same facts as its landing (kadesh-pos `components/landing/content.ts`) and its cheapest
 * active plan: change them together.
 */
export const POS_SERVICE = {
  title: "¿Vendes en mostrador? Ya tengo el sistema listo.",
  description:
    "Kadesh POS es mi punto de venta para tiendas. Funciona en el navegador de la computadora o tableta que ya tienes, sin pagar un desarrollo.",
  features: [
    {
      icon: BarCode01Icon,
      title: "Caja y corte",
      description: "Vende con lector o por nombre, por pieza, peso, metro o talla, y cuadra el cajón al cerrar.",
    },
    {
      icon: Invoice03Icon,
      title: "Recibos y recargas",
      description: "Cobra luz, agua, internet y recargas de celular en la misma caja. Se activa a solicitud de cada tienda.",
    },
    {
      icon: CreditCardIcon,
      title: "Tarjeta, efectivo y fiado",
      description: "Combina formas de pago y lleva la cuenta de cada cliente con su límite de crédito.",
    },
    {
      icon: PackageIcon,
      title: "Inventario",
      description: "Existencias, avisos de stock bajo y conteos de anaquel con el lector.",
    },
    {
      icon: UserMultipleIcon,
      title: "Cajeros y sucursales",
      description: "Cada cajero entra con su PIN y sus permisos. Cada sucursal lleva su propio inventario.",
    },
    {
      icon: ChartLineData01Icon,
      title: "Reportes",
      description: "Lo vendido por día, por cajero y por forma de pago, desde donde estés.",
    },
  ],
  priceFrom: "$199",
  pricePeriod: "MXN al mes",
  trialNote: "14 días de prueba, sin tarjeta",
  cta: "Conocer Kadesh POS",
  url: "https://pos.kadesh.com.mx",
  image: "/images/servicios/kadesh-pos.webp",
  imageAlt: "Caja de Kadesh POS con una venta de cinco productos: ropa por talla, ferretería, cable por metro y copias",
} as const;

/** The three steps of the ad, word for word. */
export const STEPS = [
  { title: "Me cuentas cómo trabajan hoy", description: "30 minutos, sin costo. Sea cual sea tu giro." },
  { title: "Ves un prototipo", description: "Antes de pagar el desarrollo." },
  { title: "Precio y tiempos por escrito", description: "Pagas por etapas, conforme avanza." },
] as const;

export const STEPS_NOTE =
  "Después lo desarrollo entre 1 y 4 semanas, según tu proceso, y te acompaño 30 días a partir de la entrega.";

export const TRUST_POINTS = [
  { icon: Invoice01Icon, text: "Facturo (CFDI)" },
  { icon: Agreement01Icon, text: "Contrato por escrito" },
  { icon: Wallet01Icon, text: "Pagos por etapas, no todo por adelantado" },
  { icon: UserShield01Icon, text: "El sistema y tus datos son tuyos" },
  { icon: CustomerSupportIcon, text: "Soporte después de la entrega" },
  {
    icon: MortarboardIcon,
    text: "Ingeniero en desarrollo de software con más de 7 años de experiencia",
  },
] as const;

export const PACKAGES = [
  {
    title: "Página web para negocio",
    price: "$9,900",
    includes: [
      "Diseño que se ve bien en celular y en computadora",
      "Configurada para aparecer en Google",
      "Botón de WhatsApp y formulario de contacto",
      "Pagos en línea si vendes por internet",
      "30 días de soporte después de la entrega",
    ],
  },
  {
    title: "Sistema a la medida",
    price: "$35,000",
    includes: [
      "Usuarios y permisos para tu equipo",
      "Reportes de ventas, inventario o lo que necesites medir",
      "Funciona desde el celular y la computadora",
      "Respaldos de tu información",
      "30 días de soporte después de la entrega",
    ],
  },
  {
    title: "App móvil Android e iOS",
    price: "$60,000",
    includes: [
      "Una app para Android y iOS",
      "Publicada en Google Play y App Store, con las cuentas a tu nombre (su costo lo pagas tú)",
      "Notificaciones a tus clientes o a tu equipo",
      "Conectada a tu sistema o panel",
      "30 días de soporte después de la entrega",
    ],
  },
] as const;

/** Prices are "desde", in MXN and before IVA: comparing them against prices with IVA would make them look higher. */
export const PACKAGES_TAX_LABEL = "MXN más IVA";

export const PACKAGES_NOTE =
  "El precio final depende de tu proceso. En el diagnóstico te doy una cotización cerrada.";

export const PACKAGES_PAYMENT_NOTE = "Pagas por etapas: 50% al iniciar, 30% a mitad y 20% al entregar.";

/** Monthly support after the 30 included days. Shown as a line under the packages. */
export const SUPPORT_PLAN = {
  title: "Soporte mensual",
  detail: "después de los 30 días incluidos",
  price: "$1,500",
  period: "MXN al mes más IVA",
} as const;

export const FAQS = [
  {
    question: "¿Qué pasa en la plática de 30 minutos?",
    answer:
      "Me cuentas qué llevas a mano y qué es lo que más tiempo te quita, y vemos juntos qué te conviene. No cuesta y no te compromete a nada.",
  },
  {
    question: "¿Necesito saber de tecnología?",
    answer:
      "No. Tú me explicas cómo trabajan hoy, con tus palabras, y yo me encargo de la parte técnica. Antes de pagar el desarrollo ves un prototipo.",
  },
  {
    question: "¿Sirve para mi giro?",
    answer:
      "Sí, porque el sistema se arma para lo que hace tu negocio: soporte técnico, alimentos, entregas, pedidos, citas, inventario, cobranza u otro proceso que hoy lleves a mano.",
  },
  {
    question: "¿Cuánto cuesta un sistema?",
    answer:
      `Un sistema a la medida va desde ${PACKAGES[1].price}, una página web desde ${PACKAGES[0].price} y una app móvil desde ${PACKAGES[2].price}, en pesos y más IVA. El precio final depende de tu proceso y te lo doy por escrito antes de empezar.`,
  },
  {
    question: "¿Cuánto tarda un sistema?",
    answer:
      "Entre 1 y 4 semanas, según qué tan complejo sea tu proceso. En la cotización te doy las fechas de cada etapa por escrito.",
  },
  {
    question: "¿Por qué no lo hago yo con IA?",
    answer:
      "La IA te ayuda a hacer una página, pero un sistema que maneja tu dinero, tus clientes y tu inventario necesita seguridad, respaldos, permisos y alguien que responda cuando algo falla.",
  },
  {
    question: "¿Qué pasa si después quiero cambios?",
    answer:
      "Los primeros 30 días después de la entrega corrijo cualquier falla sin costo. Después puedes contratar soporte mensual desde $1,500 MXN más IVA. Los cambios nuevos se cotizan aparte, con precio cerrado antes de empezar.",
  },
  {
    question: "¿El sistema es mío?",
    answer:
      "Sí. El sistema y tus datos son tuyos, y queda así en el contrato. Te entrego el código en GitHub. El servidor lo contratas y lo pagas tú, o si prefieres lo pongo en mi servidor con una renta mensual aparte.",
  },
  {
    question: "¿Trabajas solo en Morelia?",
    answer:
      "Estoy en Morelia y atiendo en persona aquí; en el resto de México y en otros países trabajo por videollamada.",
  },
  {
    question: "¿Cómo son los pagos?",
    answer:
      "Por etapas: 50% al iniciar, 30% a mitad del desarrollo, cuando ya puedes ver lo que se hizo, y 20% al entregar. Los precios son más IVA y facturo (CFDI).",
  },
] as const;

export const FORM_COPY = {
  title: "Cuéntame qué llevas a mano",
  subtitle: "Lo más rápido es WhatsApp. Si prefieres, déjame tus datos y te escribo yo para acordar los 30 minutos.",
  submit: "Que Marco me escriba",
  submitting: "Enviando…",
  success: "Listo, te escribo por WhatsApp en menos de 24 horas hábiles.",
  successWhatsApp: "Escribirme por WhatsApp ahora",
  genericError: "No pudimos enviar tu solicitud. Intenta de nuevo o escríbeme por WhatsApp.",
} as const;
