import { SkeletonGrid, SkeletonHeading, SkeletonText } from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-6 flex items-center gap-4">
        <div className="skeleton h-14 w-14 rounded-2xl" />
        <div>
          <SkeletonText className="w-24" />
          <SkeletonHeading className="mt-2 h-8 w-64" />
        </div>
      </div>
      <SkeletonGrid count={12} />
    </div>
  );
}