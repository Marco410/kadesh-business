import type { Metadata } from "next";
import { SERVICES_SEO } from "kadesh/components/services";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";

const SIGNATURE_NAME = "Marco Castañeda";
const canonical = `${SITE_URL}${Routes.servicios}`;

export const metadata: Metadata = {
  // `absolute`: the root template would append "| KADESH" a second time.
  title: { absolute: SERVICES_SEO.title },
  description: SERVICES_SEO.description,
  // The root metadata signs as «KADESH Negocios», a different product.
  authors: [{ name: SIGNATURE_NAME }],
  creator: SIGNATURE_NAME,
  publisher: "Kadesh",
  keywords: [
    "desarrollo de sistemas Morelia",
    "sistemas a la medida",
    "desarrollo de apps Morelia",
    "apps Android e iOS",
    "páginas web Morelia",
    "programador Morelia",
    "software para negocios México",
  ],
  openGraph: {
    title: SERVICES_SEO.title,
    description: SERVICES_SEO.description,
    url: canonical,
    siteName: "Kadesh",
    locale: "es_MX",
    type: "website",
    images: [
      {
        url: SERVICES_SEO.ogImage,
        width: 1200,
        height: 630,
        alt: "Kadesh: sistemas a la medida, apps y páginas web para negocios",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SERVICES_SEO.title,
    description: SERVICES_SEO.description,
    images: [SERVICES_SEO.ogImage],
  },
  alternates: { canonical },
};

export default function ServiciosLayout({ children }: { children: React.ReactNode }) {
  return children;
}
