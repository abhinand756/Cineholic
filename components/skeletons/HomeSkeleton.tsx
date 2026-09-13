import {
  Shimmer,
  SkeletonHeading,
  SkeletonPill,
  SkeletonRow,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function HomeSkeleton() {
  return (
    <>
      {/* ---- Hero ---- */}
      <section
        className="relative -mt-16 h-[100vh] min-h-[560px] w-full overflow-hidden bg-background"
        aria-hidden
      >
        <div className="skeleton absolute inset-0 opacity-50" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/70" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-32 sm:px-6 lg:px-8">
          <SkeletonPill className="h-6 w-32" />
          <div className="mt-5 space-y-3">
            <Shimmer className="h-10 w-3/4 rounded-xl sm:h-12" />
            <Shimmer className="h-10 w-1/2 rounded-xl sm:h-12" />
          </div>

          <div className="mt-6 flex items-center gap-4">
            <SkeletonPill className="h-6 w-14 rounded-full" />
            <SkeletonText className="w-28" />
          </div>

          <SkeletonText className="mt-5 w-8/12 max-w-xl" />
          <SkeletonText className="mt-2.5 w-6/12 max-w-lg" />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <SkeletonPill className="h-12 w-40 rounded-full" />
            <SkeletonPill className="h-12 w-52 rounded-full" />
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
          <Shimmer className="h-1.5 w-10 rounded-full" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Shimmer key={i} className="h-1.5 w-1.5 rounded-full" />
          ))}
        </div>
      </section>

      {/* ---- Rows ---- */}
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8" aria-hidden>
        <SkeletonRow count={7} />
        <SkeletonRow count={7} />
        <SkeletonRow count={7} />
        <SkeletonRow count={7} />

        <div className="space-y-4">
          <SkeletonHeading />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonPill key={i} className="h-9 w-24" />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}