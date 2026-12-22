"use client";

import { TONE_FILL_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { POST_PRODUCT_OPTIONS } from "./constants";
import { optionClass, productTone } from "./contentStyles";

/**
 * «Dónde se publica» / «Blog» of a post or a category: three options, the chosen one in ink, each
 * with the dot of its product (SaaS orange tint, Pet blue, both gray). Same values as before.
 */
export default function BlogProductPicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {POST_PRODUCT_OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              optionClass(selected),
              "inline-flex h-11 items-center justify-center gap-2 rounded-[14px] text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            <span
              aria-hidden
              className={cn("size-2 shrink-0 rounded-full", TONE_FILL_CLASS[productTone(option.value)])}
            />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
