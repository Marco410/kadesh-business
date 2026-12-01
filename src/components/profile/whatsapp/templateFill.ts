import { DISPLAY_TIME_ZONE } from "kadesh/utils/format-date";

/**
 * Helpers for filling a template's `{{n}}` variables from the start-message picker.
 *
 * A variable is filled from a *source* (greeting, client, me, my company) or with free text. The
 * picker remembers the source per template, not the resolved value: picking «Cliente» for
 * `{{2}}` once means the next lead gets its own name there, never the previous one's.
 */

export type FillSourceId = "greeting" | "client" | "me" | "company";

export type VariableFill = { source: FillSourceId } | { text: string };

export type FillContext = {
  clientName: string;
  myName: string;
  companyName: string;
  now?: Date;
};

export const FILL_SOURCES: Array<{ id: FillSourceId; label: string }> = [
  { id: "greeting", label: "Saludo" },
  { id: "client", label: "Cliente" },
  { id: "me", label: "Mi nombre" },
  { id: "company", label: "Mi empresa" },
];

const hourFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: DISPLAY_TIME_ZONE,
});

/** «buen día» / «buenas tardes» / «buenas noches», by the hour in Mexico. */
export function greetingFor(now = new Date()): string {
  const hour = Number(hourFormat.format(now));
  if (hour >= 5 && hour < 12) return "buen día";
  if (hour >= 12 && hour < 19) return "buenas tardes";
  return "buenas noches";
}

export function resolveSource(id: FillSourceId, ctx: FillContext): string {
  switch (id) {
    case "greeting":
      return greetingFor(ctx.now);
    case "client":
      return ctx.clientName;
    case "me":
      return ctx.myName;
    case "company":
      return ctx.companyName;
  }
}

export function resolveFill(fill: VariableFill | undefined, ctx: FillContext): string {
  if (!fill) return "";
  return "source" in fill ? resolveSource(fill.source, ctx) : fill.text;
}

/** «servicios_software_presentacion» → «Servicios software presentacion». */
export function prettyTemplateName(name: string): string {
  const spaced = name.replace(/[_-]+/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export const CATEGORY_LABELS: Record<string, string> = {
  MARKETING: "Marketing",
  UTILITY: "Utilidad",
  AUTHENTICATION: "Autenticación",
};

/**
 * The words around `{{index}}` in the body, so each field says where it lands:
 * «Hola ▢, soy Marco Castañeda…». Other variables show as «…».
 */
export function variableContext(bodyText: string, index: number, radius = 28) {
  const marker = new RegExp(`\\{\\{\\s*${index}\\s*\\}\\}`);
  const match = marker.exec(bodyText);
  if (!match) return null;
  const clean = (text: string) => text.replace(/\{\{\s*\d+\s*\}\}/g, "…").replace(/\s+/g, " ");
  const rawBefore = bodyText.slice(Math.max(0, match.index - radius), match.index);
  const rawAfter = bodyText.slice(match.index + match[0].length, match.index + match[0].length + radius);
  const before = clean(rawBefore).trimStart();
  const after = clean(rawAfter).trimEnd();
  return {
    before: (match.index > radius ? "…" : "") + before,
    after: after + (match.index + match[0].length + radius < bodyText.length ? "…" : ""),
  };
}

/** Body split into text and variable slots, for a preview that highlights what was filled. */
export function splitBody(bodyText: string): Array<{ text: string } | { variable: number }> {
  const parts: Array<{ text: string } | { variable: number }> = [];
  let last = 0;
  for (const match of bodyText.matchAll(/\{\{\s*(\d+)\s*\}\}/g)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: bodyText.slice(last, at) });
    parts.push({ variable: Number(match[1]) });
    last = at + match[0].length;
  }
  if (last < bodyText.length) parts.push({ text: bodyText.slice(last) });
  return parts;
}
