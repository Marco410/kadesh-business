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
    <footer className="w-full bg-gray-900 dark:bg-black text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand + identidad legal (NAP para verificación de marca) */}
          <div>
            <Logo className="mb-4" />
            <p className="text-gray-400 text-sm leading-relaxed">
              Prospección B2B inteligente. Extrae leads desde Google Maps e INEGI y gestiona ventas en un CRM integrado.
            </p>
            <address className="mt-4 not-italic text-sm text-gray-400 leading-relaxed space-y-1">
              <p className="text-white font-medium">{KADESH_LEGAL.legalName}</p>
              <p>{formatKadeshLegalAddress()}</p>
              <p>
                <a
                  href={KADESH_LEGAL.tel}
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {KADESH_LEGAL.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${KADESH_LEGAL.email}`}
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {KADESH_LEGAL.email}
                </a>
              </p>
            </address>
          </div>

          {/* Producto */}
          <div>
            <h4 className="text-white font-bold mb-4">Producto</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.producto.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Familia Kadesh y aliados: en medio de la home distraían a quien vino a probar el Radar. */}
          <div>
            <h4 className="text-white font-bold mb-4">Familia Kadesh y aliados</h4>
            <ul className="space-y-2">
              {ALLIES.map((ally) => (
                <li key={ally.href}>
                  <a
                    href={ally.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors text-sm"
                  >
                    {ally.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Nichos SEO */}
          <div>
            <h4 className="text-white font-bold mb-4">Encuentra tus clientes</h4>
            <ul className="space-y-2">
              {NICHE_FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm text-center md:text-left">
              {/* El HTML puede venir de caché (ISR) de antes de Año Nuevo: solo este texto. */}
              © <span suppressHydrationWarning>{currentYearMx()}</span> KADESH. Todos los derechos reservados.
            </p>
            <p className="text-gray-400 text-sm text-center md:text-right">
              Hecho con ❤️ para equipos de ventas B2B
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

