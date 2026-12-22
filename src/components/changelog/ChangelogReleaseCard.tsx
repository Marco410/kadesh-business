"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import ChangelogReleaseBody from "./ChangelogReleaseBody";
import { CHANGELOG_BODY_COLLAPSE_CHARS } from "./constants";
import { formatReleaseDate } from "./format-release-date";
import type { SystemRelease } from "./types";

interface ChangelogReleaseCardProps {
  release: SystemRelease;
  isLatest?: boolean;
  /** Kept for callers; the list no longer staggers an entrance animation. */
  index?: number;
}

/**
 * One release on brand v2: version and date in mono on the left (above the notes on phones),
 * title and notes on the right. The latest version gets the ink chip.
 */
export default function ChangelogReleaseCard({
  release,
  isLatest = false,
}: ChangelogReleaseCardProps) {
  const body = release.body?.trim() ?? "";
  const isCollapsible = body.length > CHANGELOG_BODY_COLLAPSE_CHARS;
  const [expanded, setExpanded] = useState(!isCollapsible);
  const displayBody =
    isCollapsible && !expanded
      ? `${body.slice(0, CHANGELOG_BODY_COLLAPSE_CHARS).trim()}…`
      : body;

  const heading = release.title?.trim() || `Versión ${release.version}`;

  return (
    <article className="grid gap-4 py-8 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10 lg:py-10">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-col md:items-start">
        <span
          className={`inline-flex h-8 items-center rounded-full px-3 font-k-mono text-[0.8rem] font-medium tabular-nums ${
            isLatest ? "bg-k-ink text-k-on-ink" : "bg-k-tile text-k-ink"
          }`}
        >
          v{release.version}
        </span>
        <time
          dateTime={release.releasedAt}
          className="font-k-mono text-[0.72rem] uppercase tracking-[0.06em] text-k-ink-muted"
        >
          {formatReleaseDate(release.releasedAt)}
        </time>
        {isLatest && (
          <span className="font-k-mono text-[0.72rem] uppercase tracking-[0.06em] text-k-accent-strong">
            Más reciente
          </span>
        )}
      </header>

      <div className="min-w-0 max-w-[68ch]">
        <h3 className="font-k-display text-[clamp(1.35rem,2.4vw,1.65rem)] font-bold leading-[1.15] tracking-[-0.025em] text-k-ink text-balance">
          {heading}
        </h3>

        {body ? (
          <div className="mt-3.5">
            <ChangelogReleaseBody body={displayBody} variant="brand" />
            {isCollapsible && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-k-display text-[0.95rem] font-semibold text-k-ink underline decoration-k-line decoration-[1.5px] underline-offset-[0.25em] transition-colors hover:decoration-k-ink"
              >
                <HugeiconsIcon
                  icon={expanded ? ArrowUp01Icon : ArrowDown01Icon}
                  size={16}
                  aria-hidden="true"
                />
                {expanded ? "Ver menos" : "Leer notas completas"}
              </button>
            )}
          </div>
        ) : (
          <p className="mt-3 text-k-ink-muted">
            Sin notas de cambio para esta versión.
          </p>
        )}
      </div>
    </article>
  );
}
