"use client";

import { useCallback, useState } from "react";
import type { VariableFill } from "./templateFill";

/**
 * What the start-message picker remembers, in this browser and per user:
 * - the last template sent, so the picker opens on it;
 * - how each template's variables were filled (a source like «Cliente», or the exact text);
 * - the user's own shortcuts («Hola, buen día», a signature…).
 *
 * Kept in localStorage on purpose: it is a convenience, needs no request and no schema change.
 * The cost is that another device starts empty.
 */

type Memory = {
  lastTemplate: string | null;
  fills: Record<string, VariableFill[]>;
  shortcuts: string[];
};

const EMPTY: Memory = { lastTemplate: null, fills: {}, shortcuts: [] };
const MAX_SHORTCUTS = 12;
const MAX_TEMPLATES = 50;

function storageKey(userId: string) {
  return `kadesh-whatsapp-template-memory:${userId}`;
}

function read(userId: string | null): Memory {
  if (!userId || typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Memory>;
    return {
      lastTemplate: typeof parsed.lastTemplate === "string" ? parsed.lastTemplate : null,
      fills: parsed.fills && typeof parsed.fills === "object" ? parsed.fills : {},
      shortcuts: Array.isArray(parsed.shortcuts)
        ? parsed.shortcuts.filter((s): s is string => typeof s === "string")
        : [],
    };
  } catch {
    return EMPTY;
  }
}

function write(userId: string | null, memory: Memory) {
  if (!userId) return;
  try {
    const names = Object.keys(memory.fills);
    const fills =
      names.length > MAX_TEMPLATES
        ? Object.fromEntries(names.slice(-MAX_TEMPLATES).map((n) => [n, memory.fills[n]]))
        : memory.fills;
    window.localStorage.setItem(storageKey(userId), JSON.stringify({ ...memory, fills }));
  } catch {
    // private window or blocked storage: the picker just starts empty next time
  }
}

export function useTemplateFillMemory(userId: string | null) {
  const [state, setState] = useState(() => ({ userId, memory: read(userId) }));
  // The session may arrive after the first render: read again when the user changes.
  if (state.userId !== userId) setState({ userId, memory: read(userId) });
  const memory = state.userId === userId ? state.memory : EMPTY;

  const update = useCallback(
    (change: (prev: Memory) => Memory) => {
      setState((prev) => {
        const next = change(prev.memory);
        write(prev.userId, next);
        return { ...prev, memory: next };
      });
    },
    [],
  );

  /** After a successful send: this template opens first next time, filled the same way. */
  const rememberSend = useCallback(
    (templateName: string, fills: VariableFill[]) =>
      update((prev) => {
        const rest = { ...prev.fills };
        delete rest[templateName];
        return { ...prev, lastTemplate: templateName, fills: { ...rest, [templateName]: fills } };
      }),
    [update],
  );

  const addShortcut = useCallback(
    (text: string) =>
      update((prev) => {
        const value = text.trim();
        if (!value || prev.shortcuts.includes(value)) return prev;
        return { ...prev, shortcuts: [value, ...prev.shortcuts].slice(0, MAX_SHORTCUTS) };
      }),
    [update],
  );

  const removeShortcut = useCallback(
    (text: string) =>
      update((prev) => ({ ...prev, shortcuts: prev.shortcuts.filter((s) => s !== text) })),
    [update],
  );

  return {
    lastTemplate: memory.lastTemplate,
    fillsFor: (templateName: string) => memory.fills[templateName] ?? null,
    shortcuts: memory.shortcuts,
    rememberSend,
    addShortcut,
    removeShortcut,
  };
}
