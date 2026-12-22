import { KADESH_LEGAL } from "kadesh/constants/legal";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";
import { FAQS, PACKAGES, SERVICES_SEO, SIGNATURE, SUPPORT_PLAN } from "./constants";

/**
 * JSON-LD for /servicios, built from the same constants the page renders so prices and
 * FAQ answers never drift from what the visitor reads. Prices are "desde", in MXN, before IVA.
 */

/** "$9,900" -> 9900 */
function priceToNumber(price: string): number {
  return Number(price.replace(/[^\d.]/g, ""));
}

const PAGE_URL = `${SITE_URL}${Routes.servicios}`;
const BUSINESS_ID = `${PAGE_URL}#business`;

function startingPriceOffer(name: string, price: string, extra: Record<string, unknown> = {}) {
  return {
    "@type": "Offer",
    name,
    url: PAGE_URL,
    priceCurrency: "MXN",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      minPrice: priceToNumber(price),
      priceCurrency: "MXN",
      valueAddedTaxIncluded: false,
      ...extra,
    },
    itemOffered: { "@type": "Service", name, provider: { "@id": BUSINESS_ID } },
  };
}

export function buildServicesStructuredData() {
  const packagePrices = PACKAGES.map((pkg) => priceToNumber(pkg.price));
  const minPrice = Math.min(...packagePrices).toLocaleString("en-US");
  const maxPrice = Math.max(...packagePrices).toLocaleString("en-US");

  const business = {
    "@type": "ProfessionalService",
    "@id": BUSINESS_ID,
    name: "Kadesh",
    description: SERVICES_SEO.description,
    url: PAGE_URL,
    image: `${SITE_URL}${SERVICES_SEO.ogImage}`,
    email: KADESH_LEGAL.email,
    telephone: KADESH_LEGAL.phoneE164,
    priceRange: `Desde $${minPrice} hasta $${maxPrice} MXN más IVA`,
    currenciesAccepted: "MXN",
    founder: {
      "@type": "Person",
      name: SIGNATURE.name.replace(/^Ing\.\s*/, ""),
      jobTitle: "Ingeniero en desarrollo de software",
      sameAs: [SIGNATURE.linkedinUrl],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Morelia",
      addressRegion: "Michoacán",
      addressCountry: "MX",
    },
    areaServed: [
      { "@type": "City", name: "Morelia" },
      { "@type": "Country", name: "México" },
    ],
    serviceType: ["Sistemas a la medida", "Desarrollo de apps Android e iOS", "Páginas web y tiendas en línea"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Paquetes de desarrollo",
      itemListElement: [
        ...PACKAGES.map((pkg) => startingPriceOffer(pkg.title, pkg.price)),
        startingPriceOffer(SUPPORT_PLAN.title, SUPPORT_PLAN.price, {
          unitCode: "MON",
          referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
        }),
      ],
    },
  };

  const faq = {
    "@type": "FAQPage",
    "@id": `${PAGE_URL}#faq`,
    url: PAGE_URL,
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return { "@context": "https://schema.org", "@graph": [business, faq] };
}

/** Serialized for a <script type="application/ld+json">; `<` is escaped so text can never close the tag. */
export function servicesStructuredDataJson(): string {
  return JSON.stringify(buildServicesStructuredData()).replace(/</g, "\\u003c");
}
