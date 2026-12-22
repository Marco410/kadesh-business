"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { FOCUS_RING_CLASS } from "./aiStyles";

type ExpandableCopyProps = {
  text: string;
  lines?: 2 | 3;
};

/**
 * Cuerpo largo que se escanea en 2 líneas y se abre al hacer clic.
 * “Ver más” solo si el clamp realmente recorta texto.
 */
export function ExpandableCopy({ text, lines = 2 }: ExpandableCopyProps) {
  const [open, setOpen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);
  const clamp = lines === 3 ? "line-clamp-3" : "line-clamp-2";

  useApplyOnKeyChange(text, () => {
    setOpen(false);
  });

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || open) return;

    const measure = () => {
      setCanExpand(el.scrollHeight > el.clientHeight + 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, lines, open]);

  return (
    <div>
      <span
        ref={textRef}
        className={
          open
            ? "block text-sm leading-snug text-dash-muted"
            : `block ${clamp} text-sm leading-snug text-dash-muted`
        }
      >
        {text}
      </span>
      {canExpand ? (
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className={`mt-1 rounded-sm text-xs font-semibold text-dash-ink underline underline-offset-2 decoration-dash-line-strong hover:decoration-dash-ink ${FOCUS_RING_CLASS}`}
          aria-expanded={open}
        >
          {open ? "Ver menos" : "Ver más"}
        </button>
      ) : null}
    </div>
  );
}
