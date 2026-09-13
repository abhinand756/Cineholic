import { SkeletonRow } from "@/components/skeletons/primitives";

export function MovieRowSkeleton({ count = 8 }: { count?: number }) {
  return <SkeletonRow count={count} />;
}