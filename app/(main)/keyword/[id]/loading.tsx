import { SkeletonGrid, SkeletonHeading } from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <SkeletonHeading className="mb-6 h-8 w-56" />
      <SkeletonGrid count={12} />
    </div>
  );
}