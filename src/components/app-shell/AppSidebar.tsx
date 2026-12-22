"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Cancel01Icon,
  Globe02Icon,
  Logout01Icon,
  SidebarLeft01Icon,
  SidebarRight01Icon,
} from "@hugeicons/core-free-icons";
import Logo from "kadesh/components/shared/Logo";
import { Routes } from "kadesh/core/routes";
import { cn } from "kadesh/utils/cn";
import { useLogout } from "kadesh/utils/useLogout";
import { useUser } from "kadesh/utils/UserContext";
import { indicatorTransition } from "./motion";
import { DashAvatar } from "./DashAvatar";
import { TONE_TEXT_CLASS, type AppTone } from "./tones";

export type AppNavItem = {
  id: string;
  label: string;
  icon: IconSvgElement;
  href: string;
  active?: boolean;
  /** Globo con un contador (pendientes). 0 / null no se muestra. */
  badge?: number | null;
  /** Ancla de los tutoriales (`data-tour`). */
  dataTour?: string;
  /** `ai`: Kadesh AI con su degradado violeta–azul (es su identidad; no se usa en otra cosa). */
  variant?: "default" | "ai";
  /** Etiqueta junto al nombre (p. ej. Beta). Colapsado se vuelve un punto. */
  extra?: ReactNode;
  /** Color de la sección: el icono va en un cuadro de ese tono (capa de color v2). Activa, el cuadro va en naranja. */
  tone?: AppTone;
};

export type AppNavGroup = {
  id: string;
  title: string;
  items: AppNavItem[];
};

/**
 * Menú lateral de los paneles (brand v2). En escritorio es una columna sobre el lienzo con una
 * línea a la derecha; la opción activa es una píldora de tinta que se desliza al cambiar (la
 * misma regla que el menú del sitio: tinta = lo seleccionado). Colapsado deja solo iconos. En
 * móvil es un cajón que abre la barra superior (siempre completo). `footer` reemplaza la tarjeta
 * de usuario (el panel de clientes pone ahí los créditos; la cuenta vive en el menú del avatar).
 */
export default function AppSidebar({
  brandTitle,
  brandSubtitle,
  groups,
  open,
  onClose,
  layoutGroupId,
  collapsed = false,
  onToggleCollapsed,
  navDataTour,
  footer,
}: {
  brandTitle: string;
  brandSubtitle: string;
  groups: AppNavGroup[];
  open: boolean;
  onClose: () => void;
  /** Separa la animación de la píldora si hubiera dos menús en pantalla. */
  layoutGroupId: string;
  collapsed?: boolean;
  /** Sin esto no hay botón para colapsar. */
  onToggleCollapsed?: () => void;
  /** Ancla de tutorial para todo el menú. */
  navDataTour?: string;
  /** Pie del menú. Sin él se muestra la tarjeta de usuario (Ir al sitio, Salir). */
  footer?: (state: { collapsed: boolean }) => ReactNode;
}) {
  const { user } = useUser();
  const logout = useLogout();
  const fullName = [user?.name, user?.lastName].filter(Boolean).join(" ").trim();
  const hasAiItem = groups.some((group) => group.items.some((item) => item.variant === "ai"));
  /** Clases que solo aplican en escritorio con el menú colapsado. */
  const slim = (classes: string) => (collapsed ? classes : null);

  return (
    <aside
      id="app-sidebar"
      aria-label="Menú del panel"
      data-open={open}
      data-collapsed={collapsed}
      className={cn(
        // Móvil: cajón fijo fuera de pantalla; `visibility` espera a que termine de salir.
        "fixed inset-y-0 left-0 z-50 flex w-[min(86vw,312px)] -translate-x-[105%] flex-col bg-dash-surface px-3 pb-4 pt-4 shadow-dash-lift",
        "invisible transition-[transform,visibility] duration-[350ms] ease-[cubic-bezier(0.16,0.84,0.44,1)]",
        "data-[open=true]:visible data-[open=true]:translate-x-0",
        // Escritorio: columna fija del grid, sobre el fondo.
        "lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-auto lg:translate-x-0 lg:border-r lg:border-dash-line lg:bg-dash-canvas lg:px-3 lg:pt-4 lg:shadow-none",
        slim("lg:px-3"),
      )}
    >
      {hasAiItem ? (
        <svg width="0" height="0" aria-hidden className="absolute">
          <defs>
            <linearGradient id="kadesh-urim-icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--ai-urim-purple)" />
              <stop offset="100%" stopColor="var(--ai-urim-blue)" />
            </linearGradient>
          </defs>
        </svg>
      ) : null}

      <div className={cn("flex items-center gap-3 px-1.5", slim("lg:justify-center lg:px-0"))}>
        {/* La K es blanca: sobre tinta negra en claro; en oscuro la tinta es clara y la K se invierte. */}
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-dash-ink">
          <Logo size={20} className="rounded-none dark:invert" />
        </span>
        <span className={cn("min-w-0 flex-1 leading-tight", slim("lg:hidden"))}>
          <strong className="block truncate font-k-display text-[1.1rem] font-extrabold tracking-[-0.03em] text-dash-ink">
            {brandTitle}
          </strong>
          <span className="mt-0.5 block truncate text-[13px] text-dash-muted">{brandSubtitle}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="flex size-11 items-center justify-center rounded-full text-dash-soft transition-colors hover:bg-dash-hover lg:hidden"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={20} />
        </button>
      </div>

      {onToggleCollapsed ? (
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar-nav"
          title={collapsed ? "Mostrar menú" : "Ocultar menú"}
          className={cn(
            "mt-4 hidden h-9 items-center gap-2 rounded-full px-3 text-[13px] font-medium text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink lg:inline-flex",
            collapsed ? "lg:mx-auto lg:w-11 lg:justify-center lg:px-0" : "self-start",
          )}
        >
          <HugeiconsIcon icon={collapsed ? SidebarRight01Icon : SidebarLeft01Icon} size={18} />
          <span className={cn(collapsed && "sr-only")}>{collapsed ? "Mostrar menú" : "Ocultar menú"}</span>
        </button>
      ) : null}

      <nav
        id="app-sidebar-nav"
        aria-label="Secciones"
        data-tour={navDataTour}
        className={cn("-mx-1 mt-5 flex-1 overflow-y-auto px-1 [scrollbar-width:thin]", onToggleCollapsed && "lg:mt-3")}
      >
        {groups.map((group, groupIndex) => (
          <div key={group.id} className="mb-4 last:mb-0">
            <p
              className={cn(
                "px-3 font-k-mono text-[0.66rem] uppercase tracking-[0.08em] text-dash-muted",
                slim("lg:sr-only"),
              )}
            >
              {group.title}
            </p>
            {collapsed && groupIndex > 0 ? (
              <span aria-hidden className="mx-auto mb-2 hidden h-px w-6 bg-dash-line-strong lg:block" />
            ) : null}
            <ul className="mt-1.5 space-y-0.5">
              {group.items.map((item) => {
                const isAi = item.variant === "ai";
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      data-tour={item.dataTour}
                      title={collapsed ? item.label : undefined}
                      aria-current={item.active ? "page" : undefined}
                      className={cn(
                        "group relative flex h-11 items-center gap-3 rounded-full px-3.5 text-[15px] transition-colors duration-200 lg:h-10",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a8561f]",
                        slim("lg:size-11 lg:justify-center lg:px-0 lg:mx-auto"),
                        item.active
                          ? cn("font-semibold", isAi ? "text-white" : "text-dash-on-ink")
                          : "font-medium text-dash-soft hover:bg-dash-hover hover:text-dash-ink",
                      )}
                    >
                      {item.active ? (
                        <motion.span
                          layoutId={`${layoutGroupId}-active`}
                          transition={indicatorTransition}
                          className={cn(
                            "absolute inset-0 rounded-full",
                            isAi ? "ai-urim-fill" : "bg-dash-ink",
                          )}
                          aria-hidden
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative flex shrink-0",
                          isAi && !item.active && "ai-urim-icon",
                          !isAi &&
                            item.tone &&
                            cn(
                              "-ml-1.5 size-7 items-center justify-center rounded-[9px]",
                              item.active
                                ? "bg-[#f7945e] text-[#141414]"
                                : cn("border border-dash-line bg-white dark:bg-black", TONE_TEXT_CLASS[item.tone]),
                            ),
                          !isAi &&
                            !item.tone &&
                            (item.active ? "text-dash-on-ink" : "text-dash-muted transition-colors group-hover:text-dash-soft"),
                        )}
                      >
                        <HugeiconsIcon icon={item.icon} size={item.tone ? 16 : 20} strokeWidth={1.8} />
                      </span>
                      <span className={cn("relative flex min-w-0 flex-1 items-center gap-2", slim("lg:sr-only"))}>
                        <span className="truncate">{item.label}</span>
                        {item.extra}
                      </span>
                      {item.badge ? (
                        <span
                          className={cn(
                            "relative flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f7945e] px-1.5 text-[11px] font-bold tabular-nums text-[#141414]",
                            slim("lg:absolute lg:-right-0.5 lg:-top-0.5 lg:h-4 lg:min-w-4 lg:px-1 lg:text-[10px]"),
                          )}
                        >
                          {item.badge > 99 ? "99+" : item.badge}
                        </span>
                      ) : item.extra && collapsed ? (
                        <span className="absolute right-1.5 top-1.5 hidden size-2 rounded-full bg-violet-400 lg:block" aria-hidden />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {footer ? (
        <div className="mt-3">{footer({ collapsed })}</div>
      ) : (
        <div
          className={cn(
            "mt-3 rounded-3xl border border-dash-line bg-dash-surface p-2.5",
            slim("lg:flex lg:flex-col lg:items-center lg:gap-2 lg:rounded-[22px] lg:p-1.5"),
          )}
        >
          <div className={cn("flex items-center gap-2.5 px-0.5", slim("lg:px-0"))}>
            <DashAvatar name={fullName || user?.email || "Kadesh"} imageUrl={user?.profileImage?.url} size="md" />
            <span className={cn("min-w-0 flex-1 leading-tight", slim("lg:hidden"))}>
              <strong className="block truncate text-sm font-semibold text-dash-ink">{fullName || "Mi cuenta"}</strong>
              <span className="block truncate text-xs text-dash-muted">{user?.email}</span>
            </span>
          </div>
          <div className={cn("mt-2 grid grid-cols-2 gap-1.5", slim("lg:mt-0 lg:grid-cols-1"))}>
            <Link
              href={Routes.home}
              title="Ir al sitio"
              className={cn(
                "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-dash-line-strong text-[13px] font-semibold text-dash-ink transition-colors hover:border-dash-ink",
                slim("lg:size-10 lg:border-transparent lg:hover:bg-dash-hover"),
              )}
            >
              <HugeiconsIcon icon={Globe02Icon} size={16} />
              <span className={cn(slim("lg:sr-only"))}>Ir al sitio</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Cerrar sesión"
              className={cn(
                "inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-dash-soft transition-colors hover:bg-dash-hover hover:text-dash-ink",
                slim("lg:size-10"),
              )}
            >
              <HugeiconsIcon icon={Logout01Icon} size={16} />
              <span className={cn(slim("lg:sr-only"))}>Salir</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
