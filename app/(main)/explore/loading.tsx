import {
  SkeletonGrid,
  SkeletonHeading,
  SkeletonPaginationBar,
  SkeletonText,
  Shimmer,
} from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12" aria-hidden>
      <div className="mb-6 flex items-center gap-3">
        <Shimmer className="h-11 w-11 rounded-2xl" />
        <div>
          <SkeletonHeading className="h-9 w-72" />
          <SkeletonText className="mt-2 w-64" />
        </div>
      </div>

      <div className="mb-8 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonText className="w-24" />
          <SkeletonText className="w-14" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <SkeletonText className="w-16" />
              <Shimmer className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-5">
        <SkeletonText className="w-40" />
      </div>

      <SkeletonGrid count={18} />
      <SkeletonPaginationBar />
    </div>
  );
}