import { ServicesPage, SERVICES_SEO } from "kadesh/components/services";
import { KADESH_LEGAL } from "kadesh/constants/legal";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Kadesh",
  description: SERVICES_SEO.description,
  url: `${SITE_URL}${Routes.servicios}`,
  image: `${SITE_URL}${SERVICES_SEO.ogImage}`,
  email: KADESH_LEGAL.email,
  telephone: KADESH_LEGAL.phoneE164,
  founder: { "@type": "Person", name: "Marco Castañeda", jobTitle: "Ingeniero en sistemas" },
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
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ServicesPage />
    </>
  );
}
