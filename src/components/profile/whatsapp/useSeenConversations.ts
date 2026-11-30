"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * «No leído» for the Chats inbox, kept in this browser: when each conversation was last seen.
 * The backend has no read receipts per person; this needs no request (it compares against the
 * inbox poll that already runs). It is per browser, so another device or teammate keeps its own.
 *
 * First visit: everything already in the list counts as seen, so the inbox does not light up
 * with old history.
 */

type SeenMap = Record<string, string>;

/** Bounded so a long-lived browser does not grow the entry forever. */
const MAX_ENTRIES = 500;

function storageKey(companyId: string) {
  return `kadesh-whatsapp-seen:${companyId}`;
}

function readSeen(companyId: string | null): SeenMap | null {
  if (!companyId || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(companyId));
    return raw ? (JSON.parse(raw) as SeenMap) : null;
  } catch {
    return null;
  }
}

function writeSeen(companyId: string, seen: SeenMap) {
  try {
    const entries = Object.entries(seen)
      .sort((a, b) => b[1].localeCompare(a[1]))
      .slice(0, MAX_ENTRIES);
    window.localStorage.setItem(storageKey(companyId), JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // private window or blocked storage: unread just resets on reload
  }
}

export function useSeenConversations(companyId: string | null) {
  // `null` = no baseline yet (first visit, or storage unavailable).
  const [seen, setSeen] = useState<SeenMap | null>(() => readSeen(companyId));

  useEffect(() => {
    if (companyId && seen) writeSeen(companyId, seen);
  }, [companyId, seen]);

  /** First load of the list: whatever is there counts as already seen. */
  const ensureBaseline = useCallback((rows: Array<{ key: string; at: string }>) => {
    setSeen((prev) => {
      if (prev) return prev;
      const baseline: SeenMap = {};
      for (const row of rows) if (row.at) baseline[row.key] = row.at;
      return baseline;
    });
  }, []);

  const markSeen = useCallback((key: string, at: string | null | undefined) => {
    if (!at) return;
    setSeen((prev) => {
      const current = prev ?? {};
      if (current[key] && current[key] >= at) return prev;
      return { ...current, [key]: at };
    });
  }, []);

  const isUnread = useCallback(
    (key: string, lastInboundAt: string | null | undefined) => {
      if (!seen || !lastInboundAt) return false;
      const lastSeen = seen[key];
      return !lastSeen || lastInboundAt > lastSeen;
    },
    [seen],
  );

  return { ready: seen !== null, ensureBaseline, markSeen, isUnread };
}
