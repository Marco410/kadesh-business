import type { ReactNode } from "react";

/**
 * Renders a WhatsApp message body the way the phone does: *bold*, _italic_, ~strike~,
 * ```monospace``` and clickable links. Builds React nodes (no HTML injection), so a message can
 * never inject markup. Markers only count at word edges, like WhatsApp ("2*3*4" stays as is).
 */

const URL_PATTERN = /(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]}])/g;

const STYLES: Array<{
  pattern: RegExp;
  wrap: (children: ReactNode, key: string) => ReactNode;
}> = [
  {
    pattern: /```([\s\S]+?)```/,
    wrap: (c, key) => (
      <code key={key} className="rounded bg-black/5 px-1 font-mono text-[0.92em] dark:bg-white/10">
        {c}
      </code>
    ),
  },
  {
    pattern: /(?<![\p{L}\p{N}*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\p{L}\p{N}*])/u,
    wrap: (c, key) => (
      <strong key={key} className="font-semibold">
        {c}
      </strong>
    ),
  },
  {
    pattern: /(?<![\p{L}\p{N}_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\p{L}\p{N}_])/u,
    wrap: (c, key) => <em key={key}>{c}</em>,
  },
  {
    pattern: /(?<![\p{L}\p{N}~])~(?!\s)([^~\n]+?)(?<!\s)~(?![\p{L}\p{N}~])/u,
    wrap: (c, key) => <s key={key}>{c}</s>,
  },
];

/** Applies the earliest style match, recursing into its content and the text around it. */
function formatInline(text: string, keyPrefix: string): ReactNode[] {
  let best: { index: number; length: number; inner: string; styleIndex: number } | null = null;
  STYLES.forEach((style, styleIndex) => {
    const match = style.pattern.exec(text);
    if (match && (best === null || match.index < best.index)) {
      best = { index: match.index, length: match[0].length, inner: match[1], styleIndex };
    }
  });
  if (!best) return text ? [text] : [];
  const { index, length, inner, styleIndex } = best as {
    index: number;
    length: number;
    inner: string;
    styleIndex: number;
  };
  const key = `${keyPrefix}-${index}`;
  const innerNodes = styleIndex === 0 ? inner : formatInline(inner, `${key}i`);
  return [
    ...(index > 0 ? [text.slice(0, index)] : []),
    STYLES[styleIndex].wrap(innerNodes, key),
    ...formatInline(text.slice(index + length), `${key}r`),
  ];
}

export default function WhatsAppText({ text }: { text: string }) {
  const parts = text.split(URL_PATTERN);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a
            key={`u${i}`}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-sky-700 underline decoration-sky-700/40 underline-offset-2 hover:decoration-sky-700 dark:text-sky-300 dark:decoration-sky-300/40"
          >
            {part}
          </a>
        ) : (
          formatInline(part, `t${i}`)
        ),
      )}
    </>
  );
}
