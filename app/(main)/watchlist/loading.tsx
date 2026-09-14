import { SkeletonGrid, SkeletonText, Shimmer } from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-10 sm:px-6 lg:px-8 xl:px-12" aria-hidden>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <Shimmer className="h-8 w-8 rounded-lg" />
          <Shimmer className="h-9 w-52 rounded-lg" />
        </div>
        <SkeletonText className="mt-2 w-72" />
      </div>

      <SkeletonGrid count={12} />
    </div>
  );
}