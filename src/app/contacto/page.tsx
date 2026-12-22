import { HugeiconsIcon } from '@hugeicons/react';
import { Building03Icon, Call02Icon, Mail01Icon } from '@hugeicons/core-free-icons';
import { BrandScope, Container, DISPLAY_CLASS, LEAD_CLASS, TILE_TITLE_CLASS } from 'kadesh/components/brand';
import { BrandNavigation, Footer } from 'kadesh/components/layout';
import { ContactForm } from 'kadesh/components/contact';
import {
  KADESH_LEGAL,
  formatKadeshLegalAddress,
} from 'kadesh/constants/legal';
import { Routes } from 'kadesh/core/routes';
import { SITE_URL } from 'kadesh/core/site';

const CONTACT_LINK_CLASS =
  'font-medium text-k-ink underline decoration-k-accent underline-offset-3 hover:text-k-accent-strong';

function ContactRow({ icon, children }: { icon: typeof Mail01Icon; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3.5">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-k-surface text-k-accent-strong">
        <HugeiconsIcon icon={icon} size={18} strokeWidth={1.8} />
      </span>
      <div className="min-w-0 pt-2 leading-relaxed text-k-ink-body">{children}</div>
    </div>
  );
}

/**
 * Contact on brand v2: headline, then the contact details (tile) beside the form (surface card).
 * Server Component: only `ContactForm` runs on the client.
 */
export default function ContactPage() {
  // Structured Data (JSON-LD) for SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contacto KADESH Negocios',
    description:
      'Página de contacto de KADESH Negocios — prospección B2B y CRM con leads desde Google Maps en México',
    url: `${SITE_URL}${Routes.contact}`,
    mainEntity: {
      '@type': 'Organization',
      name: KADESH_LEGAL.brandName,
      legalName: KADESH_LEGAL.legalName,
      url: SITE_URL,
      email: KADESH_LEGAL.email,
      telephone: KADESH_LEGAL.phoneE164,
      description:
        'Plataforma SaaS B2B que extrae leads de Google Maps y los guarda en un CRM integrado',
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${KADESH_LEGAL.streetAddress}, ${KADESH_LEGAL.neighborhood}`,
        addressLocality: KADESH_LEGAL.addressLocality,
        addressRegion: KADESH_LEGAL.addressRegion,
        postalCode: KADESH_LEGAL.postalCode,
        addressCountry: KADESH_LEGAL.addressCountry,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Soporte al cliente',
        email: KADESH_LEGAL.email,
        telephone: KADESH_LEGAL.phoneE164,
        areaServed: 'MX',
        availableLanguage: 'Spanish',
      },
    },
  };

  return (
    <BrandScope product="negocios">
      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <BrandNavigation />

      <main className="min-h-screen">
        <header className="pb-10 pt-28 lg:pb-14 lg:pt-40">
          <Container>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
              <h1 className={`${DISPLAY_CLASS} text-k-ink`}>Contáctanos</h1>
              <p className={LEAD_CLASS}>
                Estamos aquí para ayudarte. Envíanos tu mensaje y te responderemos lo antes posible.
              </p>
            </div>
          </Container>
        </header>

        <section aria-labelledby="contact-form-heading" className="pb-18 lg:pb-30">
          <Container>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start">
              <address className="not-italic rounded-k-card bg-k-tile p-6 sm:p-8 lg:sticky lg:top-28">
                <h2 className={`${TILE_TITLE_CLASS} text-k-ink`}>Datos de contacto</h2>
                <div className="mt-6 space-y-5">
                  <ContactRow icon={Building03Icon}>
                    <p className="font-medium text-k-ink">{KADESH_LEGAL.legalName}</p>
                    <p className="mt-1 text-[0.95rem]">{formatKadeshLegalAddress()}</p>
                  </ContactRow>
                  <ContactRow icon={Call02Icon}>
                    Teléfono:{' '}
                    <a href={KADESH_LEGAL.tel} className={`${CONTACT_LINK_CLASS} block`}>
                      {KADESH_LEGAL.phoneDisplay}
                    </a>
                  </ContactRow>
                  <ContactRow icon={Mail01Icon}>
                    Correo:{' '}
                    <a href={`mailto:${KADESH_LEGAL.email}`} className={`${CONTACT_LINK_CLASS} block [overflow-wrap:anywhere]`}>
                      {KADESH_LEGAL.email}
                    </a>
                  </ContactRow>
                </div>
              </address>

              <div className="min-w-0">
                <h2 id="contact-form-heading" className="sr-only">
                  Formulario de contacto
                </h2>
                <ContactForm />
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </BrandScope>
  );
}
