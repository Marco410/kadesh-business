import { HugeiconsIcon } from "@hugeicons/react";
import { FileNotFoundIcon } from "@hugeicons/core-free-icons";

export default function ChangelogEmptyState() {
  return (
    <div className="flex flex-col items-start gap-4 rounded-k-card border border-k-line bg-k-surface px-6 py-10 sm:px-10 sm:py-14">
      <span className="grid size-12 place-items-center rounded-full bg-k-tile text-k-ink">
        <HugeiconsIcon icon={FileNotFoundIcon} size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="font-k-display text-[1.5rem] font-bold leading-[1.15] tracking-[-0.025em] text-k-ink">
        Aún no hay novedades publicadas
      </h3>
      <p className="max-w-[52ch] leading-relaxed text-k-ink-body">
        Cuando publiquemos una nueva versión de KADESH Negocios, aparecerá aquí
        con el detalle de mejoras y correcciones.
      </p>
    </div>
  );
}
