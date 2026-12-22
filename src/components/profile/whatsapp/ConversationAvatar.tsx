import { HugeiconsIcon } from "@hugeicons/react";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { TONE_TILE_CLASS, personTone } from "kadesh/components/app-shell/tones";
import { initials } from "./chatFormat";

/**
 * Initials on the person tone of the color layer (`personTone`, keyed by the contact's id: lead,
 * teammate or phone), so the same contact has the same color here and in the rest of the panel.
 * Internal team chats get the team icon on a neutral tile instead.
 */
export default function ConversationAvatar({
  name,
  colorKey,
  isTeam = false,
  size = "md",
}: {
  name: string;
  /** Stable id of the contact (lead id, teammate id or phone key). */
  colorKey: string;
  isTeam?: boolean;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "size-9 text-[12px]" : "size-11 text-[14px]";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 select-none items-center justify-center rounded-full font-k-display font-bold tracking-[-0.02em] ${box} ${
        isTeam ? "bg-dash-surface-2 text-dash-soft" : TONE_TILE_CLASS[personTone(colorKey)]
      }`}
    >
      {isTeam ? <HugeiconsIcon icon={UserGroupIcon} size={size === "sm" ? 16 : 20} /> : initials(name)}
    </span>
  );
}
