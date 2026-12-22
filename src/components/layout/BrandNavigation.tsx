"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { NICHE_TARGET_MAPPING } from "kadesh/constants/constans";
import { useUser } from "kadesh/utils/UserContext";
import { isPlatformAdminUser } from "kadesh/utils/user-roles";
import { useLogout } from "kadesh/utils/useLogout";
import { useIsClient } from "kadesh/utils/useIsClient";
import { NotificationBell } from "kadesh/components/notifications";
import { PillButton } from "kadesh/components/brand";
import { TRIAL_CTA_HREF } from "kadesh/components/home/landing-cta";
import ThemeToggle from "./ThemeToggle";
import FontSizeSlider from "./FontSizeSlider";

const NICHE_LINKS = Object.entries(NICHE_TARGET_MAPPING).map(([slug, data]) => ({
  label: data.title,
  href: `/clientes-para-${slug}`,
}));

/** `wide`: only from `xl`, where the pill group has room for them. */
const PAGE_LINKS = [
  { label: "Precios", href: Routes.precios, wide: false },
  { label: "Servicios", href: Routes.servicios, wide: false },
  { label: "Blog", href: Routes.blog.index, wide: false },
  { label: "Conócenos", href: Routes.conocenos, wide: true },
  { label: "Contacto", href: Routes.contact, wide: true },
] as const;

const KADESH_AI_HREF = `${Routes.home}${Routes.navigation.kadeshAi}`;
const LINK_PILL =
  "whitespace-nowrap rounded-full px-3.5 py-2 text-[0.9rem] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-k-accent-strong";
/** Current page: solid ink pill (DESIGN.md → ink marks the selected item). */
const LINK_PILL_ACTIVE = "bg-k-ink text-k-on-ink";
const LINK_PILL_IDLE = "text-k-ink-body hover:bg-k-surface hover:text-k-ink";
const NICHE_PATH_PREFIX = "/clientes-para";

/** True when `pathname` is `href` or a page below it (`/blog/<post>` keeps «Blog» active). */
function isCurrentSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
const MENU_ITEM =
  "block rounded-xl aria-[current=page]:bg-k-tile aria-[current=page]:font-semibold px-3 py-2 text-sm text-k-ink transition-colors hover:bg-k-tile focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-k-accent-strong";
const DRAWER_LINK =
  "block rounded-2xl aria-[current=page]:bg-k-ink aria-[current=page]:text-k-on-ink aria-[current=page]:hover:bg-k-ink px-4 py-3.5 font-k-display text-[1.35rem] font-semibold tracking-[-0.02em] text-k-ink transition-colors hover:bg-k-tile";

/**
 * Site navigation on brand v2 (DESIGN.md → Navigation): a floating pill with the links in a tile
 * group, Kadesh AI in its own violet–blue, and the accent `PillButton` as the one main action.
 * Used by pages on brand v2 (the home); v1 pages keep `Navigation` until their own step.
 * Same destinations as `Navigation`.
 */
export default function BrandNavigation() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nicheOpen, setNicheOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const nicheRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const { user } = useUser();
  const logout = useLogout();
  const { resolvedTheme } = useTheme();
  const mounted = useIsClient();
  const isDark = mounted && resolvedTheme === "dark";
  const isAdmin = Boolean(user?.id && isPlatformAdminUser(user));
  const pathname = usePathname() ?? "";
  const onNichePage = pathname.startsWith(NICHE_PATH_PREFIX);
  const currentProps = (href: string) =>
    isCurrentSection(pathname, href) ? ({ "aria-current": "page" } as const) : {};

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (nicheRef.current && !nicheRef.current.contains(target)) setNicheOpen(false);
      if (avatarRef.current && !avatarRef.current.contains(target)) setAvatarOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setNicheOpen(false);
      setAvatarOpen(false);
      setDrawerOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <div className="fixed inset-x-0 top-3 z-50">
        <div className="mx-auto w-full max-w-[77.5rem] px-4 sm:px-6">
          <nav
            aria-label="Principal"
            className="flex items-center justify-between gap-3 rounded-full border border-k-line bg-[color-mix(in_srgb,var(--k-surface)_84%,transparent)] py-1.5 pl-4 pr-1.5 backdrop-blur-[14px] sm:pl-5"
          >
            <Link href={Routes.home} className="flex shrink-0 items-center gap-2" aria-label="Kadesh, inicio">
              <Image
                src="/logo.png"
                alt=""
                width={28}
                height={28}
                className="size-7 object-contain invert dark:invert-0"
                priority
              />
              <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">Kadesh</span>
            </Link>

            <div className="hidden items-center gap-0.5 rounded-full bg-k-tile p-1 lg:flex">
              <div className="relative" ref={nicheRef}>
                <button
                  type="button"
                  onClick={() => setNicheOpen((open) => !open)}
                  aria-expanded={nicheOpen}
                  aria-controls="brand-nav-niches"
                  className={`${LINK_PILL} ${onNichePage ? LINK_PILL_ACTIVE : LINK_PILL_IDLE} inline-flex items-center gap-1`}
                >
                  Clientes para
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={15}
                    aria-hidden
                    className={`transition-transform ${nicheOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {nicheOpen ? (
                  <div
                    id="brand-nav-niches"
                    className="absolute left-0 top-full mt-3 max-h-[340px] min-w-[260px] overflow-y-auto rounded-[1.25rem] border border-k-line bg-k-surface p-2 shadow-k-soft"
                  >
                    {NICHE_LINKS.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setNicheOpen(false)}
                        className={MENU_ITEM}
                        {...currentProps(link.href)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
              {PAGE_LINKS.map((link) => {
                const current = isCurrentSection(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={`${LINK_PILL} ${current ? LINK_PILL_ACTIVE : LINK_PILL_IDLE} ${link.wide ? "hidden xl:inline-flex" : ""}`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <Link
                href={KADESH_AI_HREF}
                className="ai-urim-fill hidden whitespace-nowrap rounded-full px-3.5 py-2 text-[0.88rem] font-semibold hover:text-white lg:inline-flex"
              >
                Kadesh AI
              </Link>
              <div className="hidden xl:block">
                <FontSizeSlider tone={isDark ? "onDark" : "onLight"} />
              </div>
              <ThemeToggle
                className="hidden size-11 place-items-center rounded-full border border-k-line bg-k-surface text-k-ink hover:bg-k-tile sm:grid"
                iconClassName="size-[18px]"
              />
              {isAdmin ? <NotificationBell light={!isDark} /> : null}

              {user?.id ? (
                <div className="relative hidden lg:block" ref={avatarRef}>
                  <button
                    type="button"
                    onClick={() => setAvatarOpen((open) => !open)}
                    aria-expanded={avatarOpen}
                    aria-label="Menú de tu cuenta"
                    className="grid size-11 place-items-center overflow-hidden rounded-full bg-k-ink font-k-display font-semibold text-k-on-ink"
                  >
                    {user.profileImage?.url ? (
                      <Image src={user.profileImage.url} alt="" width={44} height={44} className="size-11 object-cover" />
                    ) : (
                      (user.name?.charAt(0) ?? "U")
                    )}
                  </button>
                  {avatarOpen ? (
                    <div className="absolute right-0 top-full mt-3 min-w-[200px] rounded-[1.25rem] border border-k-line bg-k-surface p-2 shadow-k-soft">
                      <Link href={Routes.panel} onClick={() => setAvatarOpen(false)} className={MENU_ITEM}>
                        Panel de control
                      </Link>
                      <Link href={Routes.panelProfile} onClick={() => setAvatarOpen(false)} className={MENU_ITEM}>
                        Mi perfil
                      </Link>
                      {isAdmin ? (
                        <Link href={Routes.panelAdmin} onClick={() => setAvatarOpen(false)} className={MENU_ITEM}>
                          Operaciones
                        </Link>
                      ) : null}
                      <Link href={Routes.novedades} onClick={() => setAvatarOpen(false)} className={MENU_ITEM}>
                        Novedades
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarOpen(false);
                          logout();
                        }}
                        className={`${MENU_ITEM} w-full text-left`}
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link
                  href={Routes.auth.login}
                  className="hidden whitespace-nowrap px-3 text-[0.92rem] font-medium text-k-ink hover:text-k-ink lg:inline-flex"
                >
                  Iniciar sesión
                </Link>
              )}

              {user?.id ? (
                <PillButton href={Routes.panel} variant="ink" size="sm" className="hidden sm:inline-flex">
                  Ir al panel
                </PillButton>
              ) : (
                <PillButton href={TRIAL_CTA_HREF} size="sm">
                  Probar gratis
                </PillButton>
              )}

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Abrir menú"
                aria-expanded={drawerOpen}
                aria-controls="brand-nav-drawer"
                className="grid size-11 place-items-center rounded-full text-k-ink hover:bg-k-tile lg:hidden"
              >
                <HugeiconsIcon icon={Menu01Icon} size={22} aria-hidden />
              </button>
            </div>
          </nav>
        </div>
      </div>

      {drawerOpen ? (
        <div
          id="brand-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          data-body-scroll-lock
          className="fixed inset-0 z-[60] overflow-y-auto bg-k-canvas px-4 pb-10 pt-3 lg:hidden"
        >
          <div className="flex items-center justify-between rounded-full border border-k-line bg-k-surface py-1.5 pl-4 pr-1.5">
            <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">Kadesh</span>
            <div className="flex items-center gap-1.5">
              <FontSizeSlider tone={isDark ? "onDark" : "onLight"} />
              <ThemeToggle
                className="grid size-11 place-items-center rounded-full border border-k-line text-k-ink"
                iconClassName="size-[18px]"
              />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Cerrar menú"
                className="grid size-11 place-items-center rounded-full bg-k-ink text-k-on-ink"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={20} aria-hidden />
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-1">
            <Link href={Routes.home} onClick={closeDrawer} className={DRAWER_LINK} {...currentProps(Routes.home)}>
              Inicio
            </Link>
            <Link href={KADESH_AI_HREF} onClick={closeDrawer} className={DRAWER_LINK}>
              <span className="ai-urim-fill rounded-full px-3 py-1 text-[1.1rem]">Kadesh AI</span>
            </Link>
            {PAGE_LINKS.map((link) => (
              <Link key={link.href} href={link.href} onClick={closeDrawer} className={DRAWER_LINK} {...currentProps(link.href)}>
                {link.label}
              </Link>
            ))}
            <details className="group rounded-2xl" open={onNichePage || undefined}>
              <summary className={`${DRAWER_LINK} flex cursor-pointer list-none items-center justify-between`}>
                Clientes para
                <HugeiconsIcon icon={ArrowDown01Icon} size={20} aria-hidden className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="max-h-[300px] overflow-y-auto px-2 pb-2">
                {NICHE_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeDrawer}
                    className={MENU_ITEM}
                    {...currentProps(link.href)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </details>
          </div>

          <div className="mt-8 grid gap-2.5 border-t border-k-line pt-6">
            {user?.id ? (
              <>
                <PillButton href={Routes.panel} variant="ink" fullWidthOnPhone onClick={closeDrawer}>
                  Ir al panel
                </PillButton>
                <Link href={Routes.panelProfile} onClick={closeDrawer} className={DRAWER_LINK}>
                  Mi perfil
                </Link>
                {isAdmin ? (
                  <Link href={Routes.panelAdmin} onClick={closeDrawer} className={DRAWER_LINK}>
                    Operaciones
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    logout();
                  }}
                  className={`${DRAWER_LINK} w-full text-left`}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone onClick={closeDrawer}>
                  Probar gratis 7 días
                </PillButton>
                <PillButton href={Routes.auth.login} variant="ghost" arrow={false} fullWidthOnPhone onClick={closeDrawer}>
                  Iniciar sesión
                </PillButton>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
