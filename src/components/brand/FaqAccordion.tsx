"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";

export type FaqItem = { question: string; answer: string };

type FaqAccordionProps = {
  items: readonly FaqItem[];
  /** Unique per page, for the button/panel ids. */
  idPrefix: string;
  columns?: 1 | 2;
  /** Index open on load; `null` for all closed. */
  defaultOpen?: number | null;
};

/**
 * Marketing FAQ (DESIGN.md → FaqAccordion). Answers stay in the HTML when closed (collapsed
 * with grid rows, not unmounted) so search and answer engines read them, and they must match
 * the page's FAQPage JSON-LD word for word.
 */
export default function FaqAccordion({ items, idPrefix, columns = 2, defaultOpen = 0 }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen);

  return (
    <div className={`grid grid-cols-1 items-start gap-3 ${columns === 2 ? "md:grid-cols-2" : ""}`}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${idPrefix}-faq-panel-${index}`;
        const buttonId = `${idPrefix}-faq-button-${index}`;
        return (
          <article key={item.question} className="overflow-hidden rounded-[1.25rem] border border-k-line bg-k-surface">
            <h3>
              <button
                id={buttonId}
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left font-k-display text-[1.05rem] font-semibold leading-snug tracking-[-0.015em] text-k-ink transition-colors duration-150 hover:bg-k-tile/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-k-accent-strong"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden
                  className={`grid size-8 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isOpen ? "rotate-45 bg-k-ink text-k-on-ink" : "bg-k-tile text-k-ink"
                  }`}
                >
                  <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-[0.98rem] leading-relaxed text-k-ink-body">{item.answer}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
