import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Accent, BrandScope, Container, DISPLAY_CLASS, LEAD_CLASS, MonoMeta, PillButton } from "kadesh/components/brand";
import { BrandNavigation, Footer } from "kadesh/components/layout";
import AdSlot from "kadesh/components/shared/AdSlot";
import { Routes } from "kadesh/core/routes";

/**
 * Where a lost visitor most likely wanted to go. Order: product first, then reading, then people.
 * Same destinations as the main navigation, so nothing here can point to another 404.
 */
const DESTINATIONS = [
  { label: "Cómo funciona Kadesh", detail: "Mira la demo paso a paso", href: `${Routes.home}#demo` },
  { label: "Planes y precios", detail: "Empieza con 7 días gratis", href: Routes.precios },
  { label: "Blog", detail: "Guías para conseguir clientes", href: Routes.blog.index },
  { label: "Servicios de desarrollo", detail: "Sistemas, apps y páginas a la medida", href: Routes.servicios },
  { label: "Conócenos", detail: "Quiénes somos y por qué existe Kadesh", href: Routes.conocenos },
  { label: "Contacto", detail: "Escríbenos y te respondemos", href: Routes.contact },
] as const;

/**
 * Site 404 on brand v2. Most visitors land here from a mistyped or old link, not from a page
 * that is coming soon, so it says the page was not found and offers the likely destinations
 * plus the house ad block. Server Component; the navigation and the ad are the client parts.
 */
export default function NotFound() {
  return (
    <BrandScope product="negocios">
      <BrandNavigation />
      <main className="pb-18 pt-32 lg:pb-28 lg:pt-40">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
            <div className="min-w-0">
              <MonoMeta>Error 404</MonoMeta>
              <h1 className={`${DISPLAY_CLASS} mt-4 text-k-ink`}>
                No encontramos esta <Accent>página.</Accent>
              </h1>
              <p className={`${LEAD_CLASS} mt-6 max-w-[56ch]`}>
                Puede que el enlace esté mal escrito o que la página ya no exista. Te dejamos a dónde
                puedes ir desde aquí.
              </p>
              <div className="mt-9 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <PillButton href={Routes.home} fullWidthOnPhone>
                  Volver al inicio
                </PillButton>
              </div>

              <nav aria-label="Páginas sugeridas" className="mt-14">
                <ul className="grid border-t border-k-line sm:grid-cols-2 sm:gap-x-8">
                  {DESTINATIONS.map((item) => (
                    <li key={item.href} className="border-b border-k-line">
                      <Link
                        href={item.href}
                        className="group flex items-center justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-k-accent-strong"
                      >
                        <span className="min-w-0">
                          <span className="block font-k-display text-[1.05rem] font-semibold tracking-[-0.01em] text-k-ink">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-sm text-k-ink-muted">{item.detail}</span>
                        </span>
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-k-tile text-k-ink transition-colors group-hover:bg-k-ink group-hover:text-k-on-ink">
                          <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <AdSlot className="self-start lg:sticky lg:top-28" />
          </div>
        </Container>
      </main>
      <Footer />
    </BrandScope>
  );
}
