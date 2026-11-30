import { DISPLAY_TIME_ZONE, dayKeyMx, formatLongDateMx } from "kadesh/utils/format-date";

/**
 * Dates and identity helpers for the Chats inbox, following how WhatsApp reads time:
 * today shows the hour, yesterday says «Ayer», this week the weekday, older the date.
 * Always in Mexico time; weekday names are ours (like the months in `format-date`) so the text
 * does not change between engines.
 */

const DAY_MS = 86_400_000;
const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

const timeFormat = new Intl.DateTimeFormat("es-MX", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: DISPLAY_TIME_ZONE,
});

/** Days between the message's day and today, both in Mexico time. */
function daysAgo(value: string, now: Date): number {
  const today = dayKeyMx(now);
  const day = dayKeyMx(value);
  if (!today || !day) return Number.POSITIVE_INFINITY;
  return Math.round((Date.parse(today) - Date.parse(day)) / DAY_MS);
}

function weekday(value: string): string {
  const key = dayKeyMx(value);
  return key ? WEEKDAYS[new Date(`${key}T12:00:00Z`).getUTCDay()] : "";
}

export function formatChatTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : timeFormat.format(date);
}

/** Timestamp of a row in the conversation list. */
export function formatListTime(value: string, now = new Date()): string {
  if (!value) return "";
  const ago = daysAgo(value, now);
  if (ago <= 0) return formatChatTime(value);
  if (ago === 1) return "Ayer";
  if (ago < 7) return weekday(value);
  const [year, month, day] = dayKeyMx(value).split("-");
  return day ? `${day}/${month}/${year.slice(2)}` : "";
}

/** Separator between days inside a chat. */
export function formatDaySeparator(value: string, now = new Date()): string {
  const ago = daysAgo(value, now);
  if (ago <= 0) return "Hoy";
  if (ago === 1) return "Ayer";
  if (ago < 7) {
    const name = weekday(value);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  return formatLongDateMx(value);
}

/** Key to group messages by day (Mexico time). */
export function dayKey(value: string): string {
  return dayKeyMx(value) || value.slice(0, 10);
}

/** Two letters for the avatar: «Hospital Veterinario» → «HV»; a phone → its last two digits. */
export function initials(name: string): string {
  const clean = name.replace(/·.*$/, "").trim();
  if (!clean) return "?";
  if (/^\+?[\d\s()-]+$/.test(clean)) return clean.replace(/\D/g, "").slice(-2) || "#";
  const words = clean.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const letters = (words.length > 1 ? [words[0], words[1]] : [words[0] ?? clean])
    .map((w) => w.match(/\p{L}/u)?.[0] ?? "")
    .join("");
  return letters.toUpperCase() || "?";
}

/**
 * Stable avatar tint per conversation, from a small palette that holds contrast in light and dark
 * (text is a deep step of the same hue, never gray on color).
 */
const AVATAR_TINTS = [
  "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200",
  "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
  "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
  "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
  "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200",
];

export function avatarTint(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}
