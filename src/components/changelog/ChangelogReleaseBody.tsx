"use client";

import { useMemo, type ReactNode } from "react";

export type ChangelogBodyVariant = "dash" | "brand";

/**
 * `dash`: dashboard tokens, for the release editor preview in Operaciones.
 * `brand`: brand v2 reading type, for /novedades.
 */
const VARIANT = {
  dash: {
    root: "space-y-3 text-[15px] leading-relaxed text-dash-soft dark:text-[#c8c8c8]",
    list: "list-disc space-y-1.5 pl-5 marker:text-orange-500",
    strong: "font-semibold text-dash-ink",
  },
  brand: {
    root: "space-y-3.5 text-[1.05rem] leading-[1.7] text-k-ink-body",
    list: "list-disc space-y-1.5 pl-5 marker:text-k-ink-muted",
    strong: "font-semibold text-k-ink",
  },
} as const;

function renderInlineMarkdown(text: string, strongClass: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className={strongClass}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

type Block =
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; items: string[] };

function parseBlocks(body: string): Block[] {
  const blocks: Block[] = [];
  const paragraphs = body.trim().split(/\n{2,}/);

  for (const raw of paragraphs) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    const isList = lines.every((l) => /^[-*•]\s+/.test(l));
    if (isList) {
      blocks.push({
        type: "list",
        items: lines.map((l) => l.replace(/^[-*•]\s+/, "")),
      });
    } else {
      blocks.push({ type: "paragraph", lines });
    }
  }

  return blocks;
}

interface ChangelogReleaseBodyProps {
  body: string;
  className?: string;
  variant?: ChangelogBodyVariant;
}

/**
 * Renders release notes: paragraphs, bullet lists, and **bold** inline.
 */
export default function ChangelogReleaseBody({
  body,
  className = "",
  variant = "dash",
}: ChangelogReleaseBodyProps) {
  const blocks = useMemo(() => parseBlocks(body), [body]);
  const tone = VARIANT[variant];

  if (blocks.length === 0) return null;

  return (
    <div className={`${tone.root} ${className}`}>
      {blocks.map((block, blockIndex) => {
        if (block.type === "list") {
          return (
            <ul
              key={blockIndex}
              className={tone.list}
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlineMarkdown(item, tone.strong)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIndex}>
            {block.lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {renderInlineMarkdown(line, tone.strong)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
