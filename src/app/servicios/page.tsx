import { ServicesPage, servicesStructuredDataJson } from "kadesh/components/services";

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: servicesStructuredDataJson() }} />
      <ServicesPage />
    </>
  );
}
