import {
  SkeletonGrid,
  SkeletonHeading,
  SkeletonPill,
  SkeletonText,
  Shimmer,
} from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-8">
        <SkeletonHeading className="h-9 w-72" />
        <SkeletonText className="mt-3 w-64" />
      </div>
      <div className="mb-8 flex gap-2">
        <SkeletonPill className="w-28" />
        <SkeletonPill className="w-32" />
        <SkeletonPill className="w-24" />
        <SkeletonPill className="w-36" />
      </div>
      <Shimmer className="mb-8 h-40 rounded-2xl" />
      <SkeletonGrid count={18} />
    </div>
  );
}