import { cn } from "@/lib/utils";

export function Shimmer({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

export function SkeletonText({ className }: { className?: string }) {
  return <Shimmer className={cn("h-3.5 rounded-md", className)} />;
}

export function SkeletonHeading({ className }: { className?: string }) {
  return <Shimmer className={cn("h-7 w-56 rounded-xl", className)} />;
}

export function SkeletonPill({ className }: { className?: string }) {
  return <Shimmer className={cn("h-9 rounded-full", className)} />;
}

export function SkeletonCircle({ className }: { className?: string }) {
  return <Shimmer className={cn("rounded-full", className)} />;
}

export function SkeletonPosterCard({ className }: { className?: string }) {
  return (
    <div className={cn("w-full", className)}>
      <Shimmer className="aspect-[2/3] w-full rounded-2xl" />
      <SkeletonText className="mt-3 w-11/12" />
      <SkeletonText className="mt-2 w-6/12" />
    </div>
  );
}

export function SkeletonRow({ count = 8 }: { count?: number }) {
  return (
    <div className="space-y-4">
      <SkeletonHeading />
      <div className="flex gap-5 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="w-[165px] flex-shrink-0 sm:w-[190px] md:w-[210px] lg:w-[225px]"
          >
            <Shimmer className="aspect-[2/3] w-full rounded-2xl" />
            <SkeletonText className="mt-3 w-9/12" />
            <SkeletonText className="mt-2 w-5/12" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 18 }: { count?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(215px,1fr))]">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonPosterCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonPaginationBar() {
  return (
    <div className="mt-10 flex items-center justify-center gap-3">
      <SkeletonPill className="h-10 w-10 rounded-full" />
      <SkeletonText className="w-40" />
      <SkeletonPill className="h-10 w-10 rounded-full" />
    </div>
  );
}