export default function CardSkeleton() {
  return (
    <div className="shrink-0 rounded-2xl border border-dash-line bg-dash-surface p-3.5" aria-hidden="true">
      <div className="mb-2.5 h-4 w-3/4 rounded-full dash-shimmer" />
      <div className="mb-4 h-3 w-1/2 rounded-full dash-shimmer" />
      <div className="flex items-center justify-between">
        <div className="h-[22px] w-20 rounded-full dash-shimmer" />
        <div className="size-7 rounded-full dash-shimmer" />
      </div>
    </div>
  );
}
