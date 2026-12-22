"use client";

/** Placeholder with the same shape as `BlogCard` (cover, meta, title, counts). */
export default function BlogCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-k-card border border-k-line bg-k-surface motion-reduce:animate-none"
    >
      <div className="aspect-[16/10] w-full bg-k-tile" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-full bg-k-tile" />
          <div className="h-3 w-24 rounded-full bg-k-tile" />
          <div className="h-3 w-16 rounded-full bg-k-tile" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4.5 w-full rounded-full bg-k-tile" />
          <div className="h-4.5 w-3/4 rounded-full bg-k-tile" />
        </div>
        <div className="mt-6 flex items-center gap-4">
          <div className="h-3.5 w-9 rounded-full bg-k-tile" />
          <div className="h-3.5 w-9 rounded-full bg-k-tile" />
          <div className="h-3.5 w-9 rounded-full bg-k-tile" />
        </div>
      </div>
    </div>
  );
}
