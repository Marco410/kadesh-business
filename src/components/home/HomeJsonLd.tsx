import { FAQ_ITEMS } from "kadesh/components/home/faq-items";

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://kadesh.com.mx/#software",
      name: "Kadesh",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://kadesh.com.mx",
      publisher: { "@id": "https://kadesh.com.mx/#organization" },
      provider: { "@id": "https://kadesh.com.mx/#organization" },
      areaServed: "MX",
      offers: [
        {
          "@type": "Offer",
          name: "Plan Starter",
          price: 399,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
        {
          "@type": "Offer",
          name: "Plan Pro",
          price: 799,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
        {
          "@type": "Offer",
          name: "Plan Agencia",
          price: 1999,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
        {
          "@type": "Offer",
          name: "250 Créditos Extra",
          price: 349,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
        {
          "@type": "Offer",
          name: "1,000 Créditos Extra",
          price: 999,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
        {
          "@type": "Offer",
          name: "3,000 Créditos Extra",
          price: 2499,
          priceCurrency: "MXN",
          category: "SaaS B2B",
          url: "https://kadesh.com.mx/precios",
        },
      ],
      description:
        "Plataforma SaaS B2B para extraer clientes potenciales de Google Maps e INEGI con teléfono y CRM integrado. Kadesh ofrece prueba gratuita de 7 días con 70 créditos gratis.",
      featureList: [
        "Extracción de leads reales desde Google Maps e INEGI",
        "Teléfonos y datos de contacto",
        "CRM integrado para seguimiento comercial",
        "Prueba gratuita de 7 días con 70 créditos gratis",
      ],
      trialAvailability: "Prueba gratuita de 7 días con 70 créditos gratis",
    },
    {
      "@type": "WebPage",
      "@id": "https://kadesh.com.mx/#webpage",
      url: "https://kadesh.com.mx/",
      name: "Leads B2B de Google Maps e INEGI con teléfono y CRM | KADESH",
      description:
        "Kadesh extrae leads B2B de Google Maps e INEGI con teléfono y dirección, y los gestiona en un CRM integrado. Prueba 7 días con 70 créditos gratis, sin tarjeta.",
      dateModified: "2026-10-14",
      inLanguage: "es-MX",
      isPartOf: { "@id": "https://kadesh.com.mx/#website" },
      about: { "@id": "https://kadesh.com.mx/#software" },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://kadesh.com.mx/og-image.png",
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://kadesh.com.mx/#faq",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    {
      "@type": "HowTo",
      "@id": "https://kadesh.com.mx/#howto",
      name: "Cómo extraer leads de Google Maps e INEGI con Kadesh",
      description:
        "Creas tu cuenta, eliges un punto en el mapa, seleccionas la categoría, el radio y la fuente (Google Maps o INEGI). Kadesh extrae teléfono y dirección y deja los prospectos en el CRM.",
      totalTime: "PT1M",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Elige un punto en el mapa",
          text: "Marca la ciudad o zona donde quieres prospectar negocios.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Selecciona la categoría",
          text: "Elige el giro en Google Maps o INEGI, por ejemplo dentistas o abogados.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Define el radio",
          text: "Acota la búsqueda al área que tu equipo puede contactar.",
        },
        {
          "@type": "HowToStep",
          position: 4,
          name: "Guarda los leads en el CRM",
          text: "Teléfono, dirección y categoría quedan listos para seguimiento.",
        },
      ],
    },
    {
      "@type": "HowTo",
      "@id": "https://kadesh.com.mx/#howto-kadesh-ai",
      name: "Cómo funciona Kadesh AI",
      description:
        "Kadesh AI ya conoce tu negocio y revisa el CRM cada día para proponerte tres siguientes pasos: a quién contactar, qué cotización empujar y qué seguimiento no puede esperar.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Cuéntale qué vendes",
          text: "Completa oferta, cliente ideal, ticket y cómo cierras. Con lo que capturas en el perfil, Kadesh AI ya sabe de tu empresa.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Revisa el pipeline",
          text: "Kadesh AI mira cotizaciones sin respuesta, clientes sin primer contacto, seguimientos vencidos y leads que se enfriaron.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Recibe tres siguientes pasos",
          text: "Cada día te dice a quién contactar, qué cotización empujar y qué seguimiento no puede esperar. El resumen también aparece en Inicio.",
        },
      ],
    },
  ],
};

export default function HomeJsonLd() {
  return (
    <script
      id="kadesh-home-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
    />
  );
}
