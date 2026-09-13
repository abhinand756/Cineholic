import { SkeletonHeading, SkeletonText, Shimmer } from "@/components/skeletons/primitives";

export default function Loading() {
  return (
    <div>
      <div className="relative">
        <Shimmer className="h-[46vh] w-full min-h-[280px]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-4 py-8">
          <div className="skeleton h-40 w-28 shrink-0 rounded-2xl" />
          <div>
            <SkeletonText className="w-24" />
            <SkeletonHeading className="mt-2 h-9 w-64" />
            <SkeletonText className="mt-3 w-32" />
          </div>
        </div>
        <SkeletonText className="mb-8 w-2/3" />
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SkeletonHeading className="mb-4 h-7 w-52" />
        <Shimmer className="grid grid-cols-2 gap-4 h-96 rounded-2xl sm:grid-cols-3 lg:grid-cols-4" />
      </div>
    </div>
  );
}