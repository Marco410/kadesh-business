import Link from 'next/link';
import Logo from '../shared/Logo';
import { NICHE_TARGET_MAPPING } from 'kadesh/constants/constans';
import {
  KADESH_LEGAL,
  formatKadeshLegalAddress,
} from 'kadesh/constants/legal';
import { Routes } from 'kadesh/core/routes';
import { currentYearMx } from 'kadesh/utils/format-date';
import { ALLIES } from 'kadesh/components/allies';

const FOOTER_LINKS = {
  producto: [
    { label: "Cómo funciona", href: "/#demo" },
    { label: "Kadesh AI", href: "/#kadesh-ai" },
    { label: "Conócenos", href: Routes.conocenos },
    { label: "Planes y precios", href: Routes.precios },
    { label: "Servicios de desarrollo", href: Routes.servicios },
    { label: "Blog", href: Routes.blog.index },
    { label: "Novedades", href: Routes.novedades },
    { label: "Programa de referidos", href: Routes.referidos },
    { label: "Contacto", href: "/contacto" },
    { label: "Iniciar sesión", href: Routes.auth.login },
    { label: "Registrarse", href: `${Routes.auth.login}?tab=register` },
  ],
  legal: [
    { label: "Términos y condiciones", href: Routes.terms },
    { label: "Privacidad", href: Routes.privacy },
    { label: "Eliminación de datos", href: Routes.dataDeletion },
  ],
};

const NICHE_FOOTER_LINKS = Object.entries(NICHE_TARGET_MAPPING)
  .slice(0, 6)
  .map(([key, value]) => ({
    href: `/clientes-para-${key}`,
    label: value.title,
  }));

export default function Footer() {
  return (
    <footer className="w-full bg-[#141414] text-[#cfccc8] dark:bg-[#0a0a0a]">
      <div className="mx-auto max-w-[77.5rem] px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand + identidad legal (NAP para verificación de marca) */}
          <div>
            <Logo className="mb-4" />
            <p className="text-sm leading-relaxed text-[#b5b2ad]">
              Prospección B2B inteligente. Extrae leads desde Google Maps e INEGI y gestiona ventas en un CRM integrado.
            </p>
            <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-[#b5b2ad]">
              <p className="font-medium text-[#f4f2ef]">{KADESH_LEGAL.legalName}</p>
              <p>{formatKadeshLegalAddress()}</p>
              <p>
                <a
                  href={KADESH_LEGAL.tel}
                  className="transition-colors hover:text-white"
                >
                  {KADESH_LEGAL.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${KADESH_LEGAL.email}`}
                  className="transition-colors hover:text-white"
                >
                  {KADESH_LEGAL.email}
                </a>
              </p>
            </address>
          </div>

          {/* Producto */}
          <div>
            <h4 className="mb-4 font-k-display font-semibold tracking-[-0.01em] text-[#f4f2ef]">Producto</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.producto.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#b5b2ad] transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 font-k-display font-semibold tracking-[-0.01em] text-[#f4f2ef]">Legal</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#b5b2ad] transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Familia Kadesh y aliados: en medio de la home distraían a quien vino a probar el Radar. */}
          <div>
            <h4 className="mb-4 font-k-display font-semibold tracking-[-0.01em] text-[#f4f2ef]">Familia Kadesh y aliados</h4>
            <ul className="space-y-2">
              {ALLIES.map((ally) => (
                <li key={ally.href}>
                  <a
                    href={ally.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#b5b2ad] transition-colors hover:text-white"
                  >
                    {ally.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Nichos SEO */}
          <div>
            <h4 className="mb-4 font-k-display font-semibold tracking-[-0.01em] text-[#f4f2ef]">Encuentra tus clientes</h4>
            <ul className="space-y-2">
              {NICHE_FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#b5b2ad] transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#2c2c2c] pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-center text-sm text-[#b5b2ad] md:text-left">
              {/* El HTML puede venir de caché (ISR) de antes de Año Nuevo: solo este texto. */}
              © <span suppressHydrationWarning>{currentYearMx()}</span> KADESH. Todos los derechos reservados.
            </p>
            <p className="text-center font-k-mono text-[0.72rem] uppercase tracking-[0.06em] text-[#9a9793] md:text-right">
              Hecho para equipos de ventas B2B
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

