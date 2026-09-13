import {
  Shimmer,
  SkeletonHeading,
  SkeletonPill,
  SkeletonRow,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function MovieDetailSkeleton() {
  return (
    <article aria-hidden className="-mt-16">
      {/* ---- Backdrop hero ---- */}
      <div className="relative h-[60vh] min-h-[300px] w-full overflow-hidden bg-background">
        <div className="skeleton absolute inset-0 opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <Shimmer className="h-10 w-3/4 rounded-xl sm:h-12" />
                <Shimmer className="h-5 w-1/2 rounded-lg" />
              </div>
              <div className="glass flex items-center gap-4 rounded-2xl border border-white/10 px-5 py-4">
                <Shimmer className="h-9 w-20 rounded-lg" />
                <div className="h-10 w-px bg-white/15" />
                <Shimmer className="h-9 w-20 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Content ---- */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          {/* Poster column */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Shimmer className="aspect-[2/3] w-full rounded-3xl" />
            <div className="mt-5 flex flex-wrap gap-2">
              {[0, 1, 2].map((i) => (
                <SkeletonPill key={i} className="h-7 w-20 rounded-full" />
              ))}
            </div>
          </div>

          {/* Main column */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {[0, 1, 2, 3].map((i) => (
                <SkeletonText key={i} className="w-24" />
              ))}
            </div>

            <div className="mt-6">
              <SkeletonHeading />
              <div className="mt-3 space-y-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <SkeletonText key={i} className={i === 4 ? "w-7/12" : "w-full"} />
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <SkeletonPill className="h-10 w-24 rounded-full" />
              <SkeletonPill className="h-10 w-28 rounded-full" />
              <SkeletonPill className="h-10 w-28 rounded-full" />
            </div>

            <div className="mt-8 flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
              <Shimmer className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <SkeletonText className="w-24" />
                <SkeletonText className="w-40" />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2 rounded-2xl border border-line bg-surface p-4">
                  <SkeletonText className="w-16" />
                  <SkeletonText className="w-20" />
                </div>
              ))}
            </div>

            <div className="mt-10">
              <SkeletonHeading />
              <div className="mt-4 flex gap-3 overflow-hidden">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="w-28 flex-shrink-0">
                    <Shimmer className="aspect-[3/4] rounded-2xl" />
                    <SkeletonText className="mt-2 w-4/5" />
                    <SkeletonText className="mt-1.5 w-3/5" />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 space-y-3">
              <SkeletonHeading />
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="flex gap-3 rounded-2xl border border-line bg-surface p-5"
                >
                  <Shimmer className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <SkeletonText className="w-24" />
                    <SkeletonText className={i === 0 ? "w-full" : "w-3/4"} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16">
          <SkeletonRow count={6} />
        </div>
      </div>
    </article>
  );
}