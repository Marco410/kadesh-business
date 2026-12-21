"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { FAQS } from "./constants";

/** Marketing FAQ from DESIGN.md: two columns, first one open, answers stay in the HTML for SEO. */
export default function ServicesFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
      {FAQS.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `services-faq-panel-${index}`;
        const buttonId = `services-faq-button-${index}`;
        return (
          <article
            key={item.question}
            className="overflow-hidden rounded-2xl border border-[#e0e0e0] bg-white dark:border-[#3a3a3a] dark:bg-[#1e1e1e]"
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[#212121] transition-colors hover:bg-[#f0f0f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-600 dark:text-white dark:hover:bg-[#252525]"
              >
                <span>{item.question}</span>
                <span
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-orange-50 transition-transform duration-200 dark:bg-orange-500/20 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  <HugeiconsIcon icon={ArrowDown01Icon} size={18} className="text-orange-800 dark:text-orange-400" aria-hidden />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="border-t border-[#e0e0e0] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#424242] dark:border-[#3a3a3a] dark:text-[#d6d6d6] sm:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
