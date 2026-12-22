"use client";

import Image from "next/image";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS, personTone } from "./tones";

/** Dos iniciales: primera letra de las dos primeras palabras (separa por espacio, @ y punto). */
export function initialsOf(text: string): string {
  const parts = text
    .split(/[\s@.]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase());
  return letters.join("") || "K";
}

const SIZES = {
  sm: { box: "size-8 text-[12px]", px: 32 },
  md: { box: "size-10 text-[14px]", px: 40 },
  lg: { box: "size-16 text-[22px]", px: 64 },
} as const;

/** Avatar de los paneles: foto si hay, si no iniciales en tinta (brand v2: el naranja queda para la acción principal). */
export function DashAvatar({
  name,
  imageUrl,
  size = "sm",
  tone = "accent",
  toneKey,
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: keyof typeof SIZES;
  /** `danger` para filas de un fallo (Actividad). */
  /** `person`: tinted by a stable hash of `toneKey` (or `name`), color layer 2026-12-21. */
  tone?: "accent" | "danger" | "neutral" | "person";
  /** Stable key for `tone="person"` (user id); falls back to `name`. */
  toneKey?: string | null;
  className?: string;
}) {
  const { box, px } = SIZES[size];
  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt=""
        width={px}
        height={px}
        className={cn("shrink-0 rounded-full object-cover", box, className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold tracking-[-0.02em]",
        tone === "accent" && "bg-dash-ink font-k-display text-dash-on-ink",
        tone === "danger" && "bg-red-600 text-white",
        tone === "neutral" && "bg-dash-surface-3 text-dash-soft",
        tone === "person" && cn("font-k-display", TONE_TILE_CLASS[personTone(toneKey || name)]),
        box,
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
