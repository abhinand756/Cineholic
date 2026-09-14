import {
  Shimmer,
  SkeletonHeading,
  SkeletonPill,
  SkeletonPosterCard,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-hidden>
      {/* header card */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="skeleton h-32" />
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="rounded-full border-4 border-surface">
              <Shimmer className="h-24 w-24 rounded-full" />
            </div>
            <div className="flex-1 pb-1 space-y-2">
              <Shimmer className="h-7 w-44 rounded-lg" />
              <SkeletonText className="w-56" />
            </div>
            <Shimmer className="h-9 w-32 rounded-full" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 rounded-2xl border border-line bg-surface-2 p-4">
                <Shimmer className="h-5 w-5 rounded-md" />
                <Shimmer className="h-7 w-10 rounded-lg" />
                <SkeletonText className="w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* movie taste + cine level */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <SkeletonHeading className="h-5 w-36" />
            <SkeletonPill className="h-7 w-24" />
          </div>
          <div className="mt-4 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <SkeletonText className="w-24" />
                <Shimmer className="h-2 flex-1 rounded-full" />
                <SkeletonText className="w-5" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <SkeletonHeading className="h-5 w-28" />
          <div className="mt-4 space-y-2">
            <SkeletonText className="w-32" />
            <Shimmer className="h-2.5 w-full rounded-full" />
            <SkeletonText className="w-40" />
          </div>
        </div>
      </div>

      {/* recently viewed */}
      <div className="mt-10">
        <SkeletonHeading />
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(215px,1fr))]">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonPosterCard key={i} />
          ))}
        </div>
      </div>

      {/* ratings */}
      <div className="mt-12">
        <SkeletonHeading />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Shimmer className="h-10 w-10 shrink-0 rounded-xl" />
                <div className="min-w-0 space-y-2">
                  <SkeletonText className="w-28" />
                  <SkeletonText className="w-20" />
                </div>
              </div>
              <SkeletonText className="w-8" />
            </div>
          ))}
        </div>
      </div>

      {/* watchlist */}
      <div className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonHeading />
          <SkeletonText className="w-14" />
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(215px,1fr))]">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonPosterCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}