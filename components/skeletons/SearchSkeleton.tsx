import {
  Shimmer,
  SkeletonGrid,
  SkeletonHeading,
  SkeletonText,
} from "@/components/skeletons/primitives";

export function SearchSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-hidden>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <Shimmer className="mx-auto h-9 w-3/4 rounded-xl" />
        <SkeletonText className="mx-auto mt-3 w-1/2" />
        <Shimmer className="mx-auto mt-8 h-12 w-full max-w-lg rounded-full" />
      </div>

      <div className="space-y-12">
        <section>
          <SkeletonHeading className="mb-4" />
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <Shimmer className="aspect-[3/4] w-full rounded-2xl" />
                <SkeletonText className="mx-auto mt-2 w-3/4" />
                <SkeletonText className="mx-auto mt-1.5 w-1/2" />
              </div>
            ))}
          </div>
        </section>

        <section>
          <SkeletonHeading className="mb-4" />
          <SkeletonGrid count={12} />
        </section>
      </div>
    </div>
  );
}