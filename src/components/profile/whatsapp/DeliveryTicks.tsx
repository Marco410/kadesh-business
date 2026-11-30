import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Tick02Icon, TickDouble02Icon } from "@hugeicons/core-free-icons";

/** WhatsApp-style ticks of a message we sent: ✓ sent, ✓✓ delivered, blue ✓✓ read, ! failed. */
export default function DeliveryTicks({
  status,
  size = 15,
}: {
  status: string | null | undefined;
  size?: number;
}) {
  if (!status || status === "received") return null;
  if (status === "failed") {
    return (
      <span title="No enviado" aria-label="No enviado" className="inline-flex text-red-600 dark:text-red-400">
        <HugeiconsIcon icon={Alert02Icon} size={size - 1} />
      </span>
    );
  }
  const label = status === "read" ? "Leído" : status === "delivered" ? "Entregado" : "Enviado";
  return (
    <span title={label} aria-label={label} className="inline-flex">
      <HugeiconsIcon
        icon={status === "sent" ? Tick02Icon : TickDouble02Icon}
        size={size}
        className={status === "read" ? "text-sky-500 dark:text-sky-400" : "text-dash-faint"}
      />
    </span>
  );
}
