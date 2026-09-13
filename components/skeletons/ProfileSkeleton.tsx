import {
  Shimmer,
  SkeletonHeading,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-hidden>
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="skeleton h-32" />
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="rounded-full border-4 border-surface">
              <Shimmer className="h-24 w-24 rounded-full" />
            </div>
            <div className="pb-1 space-y-2">
              <Shimmer className="h-7 w-44 rounded-lg" />
              <SkeletonText className="w-56" />
            </div>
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

      <div className="mt-10">
        <SkeletonHeading />
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-2xl border border-line bg-surface px-5 py-4"
            >
              <div className="space-y-2">
                <SkeletonText className="w-44" />
                <SkeletonText className="w-28" />
              </div>
              <SkeletonText className="w-10" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <SkeletonHeading />
        <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <Shimmer className="aspect-[2/3] w-full rounded-2xl" />
              <SkeletonText className="mt-2 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}