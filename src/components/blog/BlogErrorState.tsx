import { HugeiconsIcon } from '@hugeicons/react';
import { WifiError01Icon } from '@hugeicons/core-free-icons';

/**
 * Error block for the blog on brand v2. The shared `ErrorState` is still v1 (yellow icon, orange
 * button) and is used by the panel, so the blog has its own with the same props it needed.
 */
export default function BlogErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-k-card border border-k-line bg-k-surface px-6 py-10 sm:px-10"
    >
      <span className="grid size-12 place-items-center rounded-full bg-k-tile text-k-ink">
        <HugeiconsIcon icon={WifiError01Icon} size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h2 className="font-k-display text-[1.35rem] font-bold leading-[1.15] tracking-[-0.025em] text-k-ink">{title}</h2>
      <p className="max-w-[52ch] leading-relaxed text-k-ink-body">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full border border-k-line px-5 py-2.5 text-sm font-semibold text-k-ink transition-colors hover:bg-k-tile"
        >
          Intentar de nuevo
        </button>
      ) : null}
    </div>
  );
}
