/**
 * Status chip on a board card. `toneClassName` tints it by the CRM status family
 * (`crmStatusPillClass`); without it the chip stays neutral.
 */
export default function StatusPill({
  label,
  toneClassName,
}: {
  label: string;
  toneClassName?: string;
}) {
  return (
    <span
      className={`inline-flex h-[22px] max-w-full min-w-0 items-center gap-1.5 rounded-full px-2 text-[0.74rem] font-semibold ${
        toneClassName ?? "bg-dash-surface-2 text-dash-soft"
      }`}
    >
      <span aria-hidden="true" className="size-[6px] shrink-0 rounded-full bg-current" />
      <span className="truncate">{label}</span>
    </span>
  );
}
