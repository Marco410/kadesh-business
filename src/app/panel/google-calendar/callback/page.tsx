import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Routes } from "kadesh/core/routes";
import GoogleCalendarCallbackSection from "kadesh/components/profile/sales/google-calendar/GoogleCalendarCallbackSection";

/**
 * Where Google sends the person back after authorizing Calendar. A minimal status layout (brand
 * v2): Kadesh mark, the status card and a link back to the panel. No site menu or footer, which
 * only added requests and pulled attention away from the result.
 */
export default function GoogleCalendarCallbackPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-k-canvas px-4 py-5 sm:px-6">
      <Link
        href={Routes.panel}
        aria-label="Kadesh, ir al panel"
        className="mx-auto flex w-fit items-center gap-2 rounded-full py-1.5"
      >
        <Image src="/logo.png" alt="" width={28} height={28} className="size-7 object-contain invert dark:invert-0" />
        <span className="font-k-display text-[1.2rem] font-extrabold tracking-[-0.03em] text-k-ink">Kadesh</span>
      </Link>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-10">
        {/* useSearchParams exige Suspense en App Router */}
        <Suspense fallback={null}>
          <GoogleCalendarCallbackSection />
        </Suspense>
        <p className="mt-6 text-center text-sm">
          <Link
            href={Routes.panel}
            className="rounded-sm font-medium text-k-ink underline decoration-k-ink/35 decoration-[1.5px] underline-offset-[3px] transition-colors hover:decoration-k-ink"
          >
            Volver al panel
          </Link>
        </p>
      </main>
    </div>
  );
}
