import {
  SkeletonGrid,
  SkeletonHeading,
  SkeletonPaginationBar,
  SkeletonPill,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function BrowseSkeleton({
  tabs = true,
  count = 18,
}: {
  tabs?: boolean;
  count?: number;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full" aria-hidden>
      <SkeletonHeading className="h-9 w-72" />
      <SkeletonText className="mt-2 w-64" />

      {tabs && (
        <div className="mt-6 flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonPill key={i} className="h-9 w-24" />
          ))}
        </div>
      )}

      <div className="mt-8">
        <SkeletonGrid count={count} />
      </div>

      <SkeletonPaginationBar />
    </div>
  );
}