/**
 * Brand v2 color layer (DESIGN.md → Panel, 2026-12-21): soft tints that carry meaning, so the
 * panel is not black and white. Tokens `--tint-*` live in globals.css (light and dark).
 * The strong orange stays reserved for the one primary action per screen.
 */
export type AppTone = "blue" | "green" | "amber" | "red" | "gray" | "violet" | "teal" | "orange";

/** Tinted tile: background + matching text/icon color. */
export const TONE_TILE_CLASS: Record<AppTone, string> = {
  blue: "bg-tint-blue text-tint-blue-fg",
  green: "bg-tint-green text-tint-green-fg",
  amber: "bg-tint-amber text-tint-amber-fg",
  red: "bg-tint-red text-tint-red-fg",
  gray: "bg-tint-gray text-tint-gray-fg",
  violet: "bg-tint-violet text-tint-violet-fg",
  teal: "bg-tint-teal text-tint-teal-fg",
  orange: "bg-tint-orange text-tint-orange-fg",
};

/** Text-only color for numerals or labels that should read in the tone. */
export const TONE_TEXT_CLASS: Record<AppTone, string> = {
  blue: "text-tint-blue-fg",
  green: "text-tint-green-fg",
  amber: "text-tint-amber-fg",
  red: "text-tint-red-fg",
  gray: "text-tint-gray-fg",
  violet: "text-tint-violet-fg",
  teal: "text-tint-teal-fg",
  orange: "text-tint-orange-fg",
};

/** Solid fill in the tone's foreground color (chart bars, dots). */
export const TONE_FILL_CLASS: Record<AppTone, string> = {
  blue: "bg-tint-blue-fg",
  green: "bg-tint-green-fg",
  amber: "bg-tint-amber-fg",
  red: "bg-tint-red-fg",
  gray: "bg-tint-gray-fg",
  violet: "bg-tint-violet-fg",
  teal: "bg-tint-teal-fg",
  orange: "bg-tint-orange-fg",
};

/**
 * Tones for people (initials of sellers, assignees, team rows). Orange is left out on purpose:
 * it belongs to the primary action. Gray is left out so a person never looks "empty".
 */
const PERSON_TONES: readonly AppTone[] = ["violet", "teal", "amber", "blue", "green", "red"];

/** Deterministic tone for a person: same id or name, same color on every screen. */
export function personTone(key: string | null | undefined): AppTone {
  if (!key) return "gray";
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) | 0;
  }
  return PERSON_TONES[Math.abs(hash) % PERSON_TONES.length];
}
