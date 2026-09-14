import {
  SkeletonGrid,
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
          <SkeletonText className="w-16" />
          <SkeletonText className="mt-1 h-7 w-56 rounded-lg" />
        </div>
      </div>

      <SkeletonGrid count={12} />
      <SkeletonPaginationBar />
    </div>
  );
}