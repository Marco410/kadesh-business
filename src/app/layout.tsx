import "./globals.css";
import {
  Inter,
  Inter_Tight,
  Instrument_Serif,
  JetBrains_Mono,
  Poppins,
} from "next/font/google";
import ClientProviders from "./ClientProviders";
import {
  FONT_SCALE_DEFAULT,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STORAGE_KEY,
} from "kadesh/components/layout/font-scale";
import {
  META_PIXEL_ID,
  getMetaPixelBaseSnippet,
} from "kadesh/components/consent/meta-pixel";
import { KADESH_LEGAL } from "kadesh/constants/legal";
import { ADSENSE_SCRIPT_SRC } from "kadesh/core/ads";

export { metadata, viewport } from "./metadata";

// Inter variable (un solo archivo con todos los pesos): es la fuente de los paneles
// (`font-dash`), que usan 500 y 600; con pesos fijos 400/700 el navegador los simulaba.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// Poppins: v1 marketing pages that have not moved to brand v2 yet. Not preloaded, so pages on
// v2 (the home) do not download it. Remove once nothing uses it (see DESIGN.md).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
  variable: "--font-poppins",
});

// Brand v2 (DESIGN.md): Inter Tight for display, Instrument Serif italic for one accent word,
// JetBrains Mono for data/meta lines. Inter stays for body text.
const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-instrument-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-jetbrains-mono",
});

const globalGeoJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://kadesh.com.mx/#organization",
      name: KADESH_LEGAL.brandName,
      legalName: KADESH_LEGAL.legalName,
      url: "https://kadesh.com.mx",
      logo: "https://kadesh.com.mx/logo.png",
      email: KADESH_LEGAL.email,
      telephone: KADESH_LEGAL.phoneE164,
      sameAs: ["https://www.facebook.com/profile.php?id=61576878181992"],
      address: {
        "@type": "PostalAddress",
        streetAddress: `${KADESH_LEGAL.streetAddress}, ${KADESH_LEGAL.neighborhood}`,
        addressLocality: KADESH_LEGAL.addressLocality,
        addressRegion: KADESH_LEGAL.addressRegion,
        postalCode: KADESH_LEGAL.postalCode,
        addressCountry: KADESH_LEGAL.addressCountry,
      },
      areaServed: {
        "@type": "Country",
        name: "México",
      },
      contactPoint: {
        "@type": "ContactPoint",
        email: KADESH_LEGAL.email,
        telephone: KADESH_LEGAL.phoneE164,
        contactType: "customer support",
        availableLanguage: ["Spanish"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://kadesh.com.mx/#website",
      url: "https://kadesh.com.mx",
      name: "Kadesh",
      inLanguage: "es-MX",
      publisher: { "@id": "https://kadesh.com.mx/#organization" },
    },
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
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script
          id="kadesh-geo-core-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalGeoJsonLd) }}
        />
        <script
          id="kadesh-font-scale"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var n=parseFloat(localStorage.getItem("${FONT_SCALE_STORAGE_KEY}")||"");if(isNaN(n))n=${FONT_SCALE_DEFAULT};if(n<${FONT_SCALE_MIN})n=${FONT_SCALE_MIN};if(n>${FONT_SCALE_MAX})n=${FONT_SCALE_MAX};document.documentElement.style.setProperty("--kadesh-font-scale",String(n));}catch(e){}})();`,
          }}
        />
        {/* Meta Pixel base siempre en el HTML (Consent Mode revoke hasta aceptar cookies). */}
        <script
          id="facebook-pixel"
          dangerouslySetInnerHTML={{
            __html: getMetaPixelBaseSnippet(META_PIXEL_ID),
          }}
        />
        {/* AdSense: en el <head> de cada página para verificar kadesh.com.mx (cubre también pet.kadesh.com.mx). */}
        <script async src={ADSENSE_SCRIPT_SRC} crossOrigin="anonymous" />
      </head>
      <body
        className={`${poppins.variable} ${inter.variable} ${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} font-sans bg-[#ffffff] dark:bg-[#121212] text-[#212121] dark:text-[#ffffff] transition-colors duration-200`}
      >
        <noscript>
          <img
            height={1}
            width={1}
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
