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
