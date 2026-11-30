import { HugeiconsIcon } from "@hugeicons/react";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { avatarTint, initials } from "./chatFormat";

/** Initials on a stable tint; internal team chats get the team icon instead. */
export default function ConversationAvatar({
  name,
  colorKey,
  isTeam = false,
  size = "md",
}: {
  name: string;
  colorKey: string;
  isTeam?: boolean;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "size-9 text-xs" : "size-12 text-sm";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-tight ${box} ${
        isTeam ? "bg-dash-surface-2 text-dash-soft" : avatarTint(colorKey)
      }`}
    >
      {isTeam ? <HugeiconsIcon icon={UserGroupIcon} size={size === "sm" ? 16 : 20} /> : initials(name)}
    </span>
  );
}
