/** Same shape as the release list: version and date on the left, title and notes on the right. */
export default function ChangelogLoadingSkeleton() {
  return (
    <div className="divide-y divide-k-line" aria-busy="true" aria-label="Cargando novedades">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="grid animate-pulse gap-4 py-8 motion-reduce:animate-none md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10 lg:py-10"
        >
          <div className="flex gap-3 md:flex-col">
            <div className="h-8 w-20 rounded-full bg-k-tile" />
            <div className="h-3.5 w-32 rounded-full bg-k-tile md:mt-1" />
          </div>
          <div>
            <div className="h-7 w-2/3 max-w-sm rounded-full bg-k-tile" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-full rounded-full bg-k-tile" />
              <div className="h-4 w-5/6 rounded-full bg-k-tile" />
              <div className="h-4 w-4/6 rounded-full bg-k-tile" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
