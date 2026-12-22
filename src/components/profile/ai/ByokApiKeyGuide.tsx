"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Key01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import {
  AI_PROVIDER,
  AI_PROVIDER_KEY_GUIDES,
  type AiProviderKey,
} from "./constants";
import { AiCardHeader } from "./AiVisuals";
import {
  AI_TONE,
  INSET_CLASS,
  QUIET_LINK_CLASS,
} from "./aiStyles";

const PROVIDER_ORDER: AiProviderKey[] = [
  AI_PROVIDER.ANTHROPIC,
  AI_PROVIDER.OPENAI,
  AI_PROVIDER.GEMINI,
];

type ByokApiKeyGuideProps = {
  provider: string;
  onSelectProvider: (provider: AiProviderKey) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Cómo sacar la API key de Claude, OpenAI o Gemini. Solo se muestra en BYOK.
 */
export function ByokApiKeyGuide({
  provider,
  onSelectProvider,
  disabled = false,
  className,
}: ByokApiKeyGuideProps) {
  return (
    <div className={cn(INSET_CLASS, "h-fit w-full p-4 sm:p-5", className)}>
      <AiCardHeader
        icon={Key01Icon}
        tone={AI_TONE}
        title="Cómo conseguir tu API key"
      />
      <p className="mt-2 text-sm leading-relaxed text-dash-muted">
        Crea una key en la consola del proveedor, elige ese proveedor a la
        izquierda y pégala. En esta modalidad Kadesh no descuenta créditos.
      </p>

      <ul className="mt-4 grid grid-cols-1 gap-2.5">
        {PROVIDER_ORDER.map((key) => {
          const guide = AI_PROVIDER_KEY_GUIDES[key];
          const selected = provider === key;
          return (
            <li
              key={key}
              className={cn(
                "relative p-4 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-[#a8561f] dark:has-[button:focus-visible]:outline-[#ffa366]",
                "rounded-2xl border bg-dash-surface transition-colors",
                selected
                  ? "border-dash-ink"
                  : "border-dash-line hover:border-dash-ink",
              )}
            >
              <button
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                aria-label={
                  selected ? `${guide.name}, elegido` : `Elegir ${guide.name}`
                }
                onClick={() => onSelectProvider(key)}
                className="absolute inset-0 cursor-pointer rounded-2xl outline-none disabled:cursor-not-allowed"
              />
              <div className="pointer-events-none relative z-[1]">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-k-display text-[0.98rem] font-semibold tracking-[-0.01em] text-dash-ink">
                    {guide.name}
                  </p>
                  {selected ? (
                    <span className="inline-flex h-[24px] items-center gap-1 rounded-full bg-dash-ink px-2.5 text-xs font-semibold text-dash-on-ink">
                      <HugeiconsIcon icon={Tick02Icon} size={12} />
                      Elegido
                    </span>
                  ) : (
                    <span className="inline-flex h-[24px] items-center rounded-full border border-dash-line-strong px-2.5 text-xs font-semibold text-dash-soft">
                      Elegir
                    </span>
                  )}
                </div>
                <ol className="mt-3 space-y-2">
                  {guide.steps.map((step, index) => (
                    <li
                      key={step}
                      className="flex gap-2.5 text-sm leading-relaxed text-dash-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-dash-ink font-k-mono text-[0.65rem] font-medium text-dash-on-ink"
                      >
                        {index + 1}
                      </span>
                      <span className="min-w-0">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <a
                href={guide.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(QUIET_LINK_CLASS, "relative z-[2] mt-3")}
              >
                {guide.consoleLabel}
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
