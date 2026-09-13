import { Clapperboard } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 bg-background px-4">
      <div className="skeleton-ring flex h-20 w-20 items-center justify-center rounded-3xl border border-line bg-surface-2">
        <Clapperboard className="h-9 w-9 text-brand" />
      </div>
      <div className="w-48 text-center">
        <p className="text-sm font-medium text-zinc-300">Loading your movies…</p>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-surface-2">
          <div className="skeleton h-full w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}