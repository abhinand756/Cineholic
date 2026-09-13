import {
  Shimmer,
  SkeletonGrid,
  SkeletonHeading,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function PersonSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-hidden>
      <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Shimmer className="aspect-[2/3] w-full max-w-[300px] rounded-3xl" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <Shimmer className="h-11 w-72 rounded-xl sm:h-12" />
              <SkeletonText className="w-32" />
            </div>
            <Shimmer className="h-16 w-28 rounded-2xl" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:max-w-2xl">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 rounded-2xl border border-line bg-surface p-4">
                <SkeletonText className="w-14" />
                <SkeletonText className="w-24" />
              </div>
            ))}
          </div>

          <div className="mt-10">
            <SkeletonHeading />
            <div className="mt-3 space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonText key={i} className={i === 5 ? "w-8/12" : "w-full"} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <SkeletonHeading/>
      </div>
      <div className="mt-5">
        <SkeletonGrid count={12} />
      </div>

      <div className="mt-16">
        <SkeletonHeading />
      </div>
      <div className="mt-5 overflow-hidden rounded-2xl border border-line">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-line/60 bg-surface px-4 py-3 last:border-b-0"
          >
            <SkeletonText className="w-10" />
            <div className="flex-1 space-y-2">
              <SkeletonText className="w-1/2" />
              <SkeletonText className="w-1/4" />
            </div>
            <SkeletonText className="w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}