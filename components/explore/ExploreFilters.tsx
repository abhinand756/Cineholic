"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import type { Genre } from "@/types";

const SORTS = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Top rated" },
  { value: "primary_release_date.desc", label: "Newest first" },
  { value: "revenue.desc", label: "Biggest grossing" },
  { value: "vote_count.desc", label: "Most voted" },
];

export function ExploreFilters({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const genre = searchParams.get("genre") ?? "";
  const year = searchParams.get("year") ?? "";
  const minRating = searchParams.get("min_rating") ?? "";
  const sort = searchParams.get("sort") ?? "popularity.desc";

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const reset = () => router.push(pathname);

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: 40 },
    (_, i) => currentYear - i
  );

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-300">
          <SlidersHorizontal className="h-4 w-4 text-brand" />
          Filters
        </h2>
        <button
          onClick={reset}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-brand"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-500">Genre</span>
          <select
            value={genre}
            onChange={(e) => update("genre", e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-white outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-500">Release year</span>
          <select
            value={year}
            onChange={(e) => update("year", e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-white outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
          >
            <option value="">Any year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-500">
            Minimum rating{" "}
            {minRating ? <b className="text-brand">≥ {Number(minRating).toFixed(1)}</b> : null}
          </span>
          <input
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={minRating || 0}
            onChange={(e) => update("min_rating", Number(e.target.value) === 0 ? "" : e.target.value)}
            className="w-full accent-brand"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-500">Sort by</span>
          <select
            value={sort}
            onChange={(e) => update("sort", e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-white outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}