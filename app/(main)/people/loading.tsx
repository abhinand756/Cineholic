import {
  SkeletonHeading,
  SkeletonPaginationBar,
  SkeletonPill,
  SkeletonText,
  Shimmer,
} from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12" aria-hidden>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <Shimmer className="h-11 w-11 rounded-2xl" />
          <div>
            <SkeletonHeading className="h-9 w-64" />
            <SkeletonText className="mt-2 w-56" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <SkeletonPill className="h-9 w-28" />
          <SkeletonPill className="h-9 w-32" />
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <SkeletonText className="w-32" />
        <SkeletonText className="w-16" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i}>
            <Shimmer className="aspect-[3/4] w-full rounded-2xl" />
            <SkeletonText className="mx-auto mt-3 w-3/4" />
            <SkeletonText className="mx-auto mt-2 w-2/5" />
          </div>
        ))}
      </div>

      <SkeletonPaginationBar />
    </div>
  );
}