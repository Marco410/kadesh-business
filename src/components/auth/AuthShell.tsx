import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandScope } from "kadesh/components/brand";
import { Routes } from "kadesh/core/routes";
import AuthPageVisual from "./AuthPageVisual";

/**
 * Frame of every /auth page (brand v2): the form column on the canvas with the Kadesh mark on
 * top and, from `lg`, the product on stage on the right. Phones get the form only.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <BrandScope product="negocios" className="min-h-dvh">
      <div className="mx-auto grid min-h-dvh w-full max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-4 lg:p-4">
        <div className="flex min-w-0 flex-col px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pb-8 lg:pt-4">
          <Link
            href={Routes.home}
            aria-label="Kadesh, inicio"
            className="flex w-fit items-center gap-2 rounded-full py-1.5"
          >
            <Image src="/logo.png" alt="" width={28} height={28} className="size-7 object-contain invert dark:invert-0" />
            <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">Kadesh</span>
          </Link>
          <main className="mx-auto flex w-full max-w-[27rem] flex-1 flex-col pt-10 sm:pt-14 lg:justify-center lg:py-12">
            {children}
          </main>
        </div>

        <aside aria-hidden className="hidden lg:block">
          <div className="sticky top-4 h-[calc(100dvh-2rem)] min-h-[40rem]">
            <AuthPageVisual />
          </div>
        </aside>
      </div>
    </BrandScope>
  );
}

/** Styles shared by the auth forms, so every page reads the same (DESIGN.md public forms). */
export const AUTH_TITLE_CLASS =
  "font-k-display text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-k-ink text-balance sm:text-[2.5rem]";
export const AUTH_TEXT_CLASS = "text-[0.95rem] leading-relaxed text-k-ink-body text-pretty";
export const AUTH_INPUT_CLASS =
  "h-13 w-full rounded-2xl border-[1.5px] border-k-line bg-k-surface px-4 text-base text-k-ink placeholder:text-k-ink-muted transition-[border-color,box-shadow] duration-150 hover:border-k-ink-muted focus:border-k-ink focus:outline-none focus:ring-4 focus:ring-k-ink/10 aria-[invalid=true]:border-red-600 dark:aria-[invalid=true]:border-red-400";
export const AUTH_LABEL_CLASS = "block text-sm font-medium text-k-ink";
/** Required mark next to a label. */
export const AUTH_REQUIRED_CLASS = "text-red-700 dark:text-red-400";
/** Primary submit: the accent split pill, full width with the arrow on the right. */
export const AUTH_SUBMIT_CLASS = "w-full justify-between!";
const NOTICE = "rounded-2xl border p-4 text-sm font-medium leading-relaxed";
export const AUTH_ERROR_CLASS = `${NOTICE} border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300`;
export const AUTH_SUCCESS_CLASS = `${NOTICE} border-green-200 bg-green-50 text-green-800 dark:border-green-900/70 dark:bg-green-950/40 dark:text-green-300`;
export const AUTH_NOTICE_CLASS = `${NOTICE} border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200`;
export const AUTH_LINK_CLASS =
  "rounded-sm font-medium text-k-ink underline decoration-k-ink/35 decoration-[1.5px] underline-offset-[3px] transition-colors hover:decoration-k-ink";
/** Show/hide password button inside the field. */
export const AUTH_EYE_BUTTON_CLASS =
  "absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-k-ink-muted transition-colors hover:bg-k-tile hover:text-k-ink";
/** Spinner inside a pill label while a request runs. */
export const AUTH_SPINNER_CLASS = "size-4 shrink-0 animate-spin rounded-full border-2 border-current border-b-transparent";
