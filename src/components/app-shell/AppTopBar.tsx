"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu01Icon } from "@hugeicons/core-free-icons";
import FontSizeSlider from "kadesh/components/layout/FontSizeSlider";
import ThemeToggle from "kadesh/components/layout/ThemeToggle";
import { NotificationBell } from "kadesh/components/notifications";
import UserMenu from "./UserMenu";

export { greetingFor } from "./greeting";

export type AppCrumb = { label: string; href?: string };

const roundIconButton =
  "flex size-10 items-center justify-center rounded-full border border-dash-line bg-dash-surface text-dash-ink transition-colors hover:bg-dash-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a8561f]";

/**
 * Barra superior de los paneles (brand v2): franja de vidrio de lado a lado con una línea abajo,
 * en móvil con el botón del menú. Migas a la izquierda; `actions`, campana, tamaño de texto,
 * tema y avatar a la derecha.
 */
export default function AppTopBar({
  crumbs,
  actions,
  menuOpen,
  onOpenMenu,
  showNotifications,
}: {
  crumbs: AppCrumb[];
  actions?: ReactNode;
  menuOpen: boolean;
  onOpenMenu: () => void;
  showNotifications: boolean;
}) {
  const current = crumbs[crumbs.length - 1]?.label ?? "";

  return (
    <header
      className={
        "sticky top-0 z-40 flex min-h-16 items-center gap-2 border-b border-dash-line bg-dash-glass px-4 py-2.5 backdrop-blur-xl backdrop-saturate-150 sm:px-6 lg:px-8"
      }
    >
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menú"
        aria-controls="app-sidebar"
        aria-expanded={menuOpen}
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-dash-line bg-dash-surface text-dash-ink transition-colors hover:bg-dash-surface-2 lg:hidden"
      >
        <HugeiconsIcon icon={Menu01Icon} size={22} />
      </button>

      <span className="min-w-0 truncate text-[15px] font-semibold text-dash-ink md:hidden">{current}</span>

      <nav aria-label="Migas" className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 ? (
                <span aria-hidden className="text-dash-faint">
                  /
                </span>
              ) : null}
              {last || !crumb.href ? (
                <span
                  aria-current={last ? "page" : undefined}
                  className={last ? "truncate font-semibold text-dash-ink" : "truncate text-dash-muted"}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="truncate text-dash-muted transition-colors hover:text-dash-ink">
                  {crumb.label}
                </Link>
              )}
            </Fragment>
          );
        })}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {actions}
        {showNotifications ? <NotificationBell variant="panel" /> : null}
        <span className="hidden sm:contents">
          <FontSizeSlider tone="panel" />
          <ThemeToggle className={roundIconButton} />
        </span>
        <UserMenu />
      </div>
    </header>
  );
}
