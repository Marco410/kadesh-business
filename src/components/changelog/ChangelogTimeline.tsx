"use client";

import ChangelogReleaseCard from "./ChangelogReleaseCard";
import type { SystemRelease } from "./types";

interface ChangelogTimelineProps {
  releases: SystemRelease[];
}

/** Releases newest first, as a divided reading list (no rail, no cards). */
export default function ChangelogTimeline({ releases }: ChangelogTimelineProps) {
  return (
    <ol className="divide-y divide-k-line">
      {releases.map((release, index) => (
        <li key={release.id}>
          <ChangelogReleaseCard release={release} isLatest={index === 0} index={index} />
        </li>
      ))}
    </ol>
  );
}
