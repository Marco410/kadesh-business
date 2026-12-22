"use client";

import { classifyAiAction, type AiActionKind } from "./actionKinds";
import type { AiActionLink } from "./useAiActionLinks";
import { ExpandableCopy } from "./ExpandableCopy";
import { AiActionLinkButton, AiKindLabel, AiKindTile } from "./AiVisuals";

export type AiActionItem = {
  title: string;
  detail: string;
};

type LinkFor = (kind: AiActionKind) => AiActionLink | null;

const ACTION_TITLE_CLASS =
  "mt-1 font-k-display text-[1.02rem] font-semibold leading-snug tracking-[-0.01em] text-dash-ink";

/**
 * Pasos en orden (resumen del día), en renglones con divisores: cuadro teñido del tipo,
 * número y tipo en mono, qué hacer, detalle desplegable y a dónde ir. Lo usan la tab de IA
 * (`AiTodayCard`) e Inicio (`DailyDigestCard`).
 */
export function AiStepTimeline({
  items,
  linkFor,
}: {
  items: AiActionItem[];
  linkFor?: LinkFor;
}) {
  return (
    <ol className="divide-y divide-dash-line border-t border-dash-line">
      {items.map((item, index) => {
        const kind = classifyAiAction(item.title, item.detail);
        const link = linkFor?.(kind) ?? null;

        return (
          <li
            key={`${item.title}-${index}`}
            className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-4 last:pb-0"
          >
            <AiKindTile kind={kind} />
            <div className="min-w-0">
              <AiKindLabel kind={kind} prefix={String(index + 1).padStart(2, "0")} />
              <p className={ACTION_TITLE_CLASS}>{item.title}</p>
              <div className="mt-1">
                <ExpandableCopy text={item.detail} />
              </div>
              {link ? <AiActionLinkButton link={link} className="mt-2" /> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Consejos sin orden (recomendaciones): renglones con divisores en dos columnas desde `sm`,
 * cada uno con su tipo. Sin número: no son pasos en orden.
 */
export function AiTipGrid({
  items,
  linkFor,
}: {
  items: AiActionItem[];
  linkFor?: LinkFor;
}) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
      {items.map((item, index) => {
        const kind = classifyAiAction(item.title, item.detail);
        const link = linkFor?.(kind) ?? null;

        return (
          <li
            key={`${item.title}-${index}`}
            className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-t border-dash-line py-4"
          >
            <AiKindTile kind={kind} />
            <div className="flex min-w-0 flex-col">
              <AiKindLabel kind={kind} />
              <p className={ACTION_TITLE_CLASS}>{item.title}</p>
              <div className="mt-1">
                <ExpandableCopy text={item.detail} lines={3} />
              </div>
              {link ? <AiActionLinkButton link={link} className="mt-2 self-start" /> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
