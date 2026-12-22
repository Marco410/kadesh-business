"use client";

import Image from "next/image";
import { TONE_TILE_CLASS, personTone } from "kadesh/components/app-shell/tones";

export interface AssigneeAvatarProps {
  name: string;
  lastName?: string | null;
  imageUrl?: string | null;
  size?: number;
  showNativeTitle?: boolean;
  /** Stable key for the person tone (user id); falls back to the full name. */
  toneKey?: string | null;
}

function initials(name: string, lastName?: string | null) {
  const a = name?.trim()?.[0] ?? "";
  const b = lastName?.trim()?.[0] ?? "";
  return (a + b).toUpperCase() || "?";
}

/**
 * Person avatar of the workspace board (brand v2 color layer): photo if any, otherwise the
 * initials tinted with the person's stable tone (`personTone`, same as `DashAvatar tone="person"`).
 */
export default function AssigneeAvatar({
  name,
  lastName,
  imageUrl,
  size = 28,
  showNativeTitle = true,
  toneKey,
}: AssigneeAvatarProps) {
  const label = initials(name, lastName);
  const fullName = `${name} ${lastName ?? ""}`.trim();
  const nativeTitle = showNativeTitle ? fullName : undefined;
  if (imageUrl) {
    return (
      <span
        title={nativeTitle}
        className="relative shrink-0 overflow-hidden rounded-full ring-2 ring-dash-surface"
        style={{ width: size, height: size }}
      >
        <Image
          src={imageUrl}
          alt=""
          width={size}
          height={size}
          className="object-cover w-full h-full"
          unoptimized
        />
      </span>
    );
  }
  return (
    <span
      className={`flex shrink-0 select-none items-center justify-center rounded-full font-k-display font-bold tracking-[-0.02em] ring-2 ring-dash-surface ${
        TONE_TILE_CLASS[personTone(toneKey || fullName)]
      }`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)) }}
      title={nativeTitle}
    >
      {label}
    </span>
  );
}
