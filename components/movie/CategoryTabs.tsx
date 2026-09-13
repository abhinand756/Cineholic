"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Category } from "@/types";
import { CATEGORY_CONFIG } from "@/types";

const CATEGORIES = Object.keys(CATEGORY_CONFIG) as Category[];

export function CategoryTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = (searchParams.get("category") as Category) ?? "popular";

  const select = (category: Category) => {
    const params = new URLSearchParams(searchParams);
    if (category === "popular") params.delete("category");
    else params.set("category", category);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {CATEGORIES.map((category) => {
        const selected = category === active;
        return (
          <button
            key={category}
            onClick={() => select(category)}
            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selected ? "text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            {selected && (
              <motion.span
                layoutId="category-tab"
                className="absolute inset-0 rounded-full bg-brand"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">{CATEGORY_CONFIG[category].label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const go = (next: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(next));
    router.push(`${pathname}?${params.toString()}#top`, { scroll: true });
  };

  const maxPage = Math.min(totalPages, 500);

  return (
    <div className="mt-10 flex items-center justify-center gap-3">
      <button
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/5 transition-colors hover:bg-white/10 disabled:opacity-40"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <span className="px-3 text-sm text-zinc-400">
        Page <span className="font-semibold text-white">{page}</span> of {maxPage}
      </span>

      <button
        onClick={() => go(page + 1)}
        disabled={page >= maxPage}
        aria-label="Next page"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/5 transition-colors hover:bg-white/10 disabled:opacity-40"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}