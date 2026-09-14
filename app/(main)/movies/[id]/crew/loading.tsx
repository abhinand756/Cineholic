import {
  SkeletonHeading,
  SkeletonText,
  Shimmer,
} from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-hidden>
      <SkeletonText className="mb-6 w-40" />

      <SkeletonHeading className="mb-8 h-9 w-72" />

      <SkeletonHeading className="mb-4 h-6 w-40" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5"
          >
            <Shimmer className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 space-y-2">
              <SkeletonText className="w-24" />
              <SkeletonText className="w-16" />
              <SkeletonText className="w-20" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <SkeletonHeading className="mb-4 h-6 w-40" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
              <Shimmer className="h-11 w-11 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonText className="w-32" />
                <SkeletonText className="w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}