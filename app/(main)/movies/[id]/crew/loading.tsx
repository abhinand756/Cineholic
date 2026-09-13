import {
  SkeletonGrid,
  SkeletonHeading,
  SkeletonText,
} from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <SkeletonText className="mb-6 w-40" />
      <SkeletonHeading className="mb-8 h-9 w-72" />
      <SkeletonHeading className="mb-4 h-6 w-40" />
      <SkeletonGrid count={15} />
    </div>
  );
}