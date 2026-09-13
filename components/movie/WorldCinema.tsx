"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Movie } from "@/types";
import { MovieRow } from "@/components/movie/MovieRow";
import { cn } from "@/lib/utils";

export interface CinemaGroupData {
  id: string;
  label: string;
  flag: string;
  movies: Movie[];
  viewAllHref?: string;
}

export function WorldCinema({ groups }: { groups: CinemaGroupData[] }) {
  const tabs = groups.filter((g) => g.movies.length > 0);
  const [selected, setSelected] = useState(0);
  if (tabs.length === 0) return null;
  const safeIndex = Math.min(selected, tabs.length - 1);
  const active = tabs[safeIndex];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            🌍 World Cinema
          </h2>
          <p className="mt-0.5 text-sm text-zinc-500">
            Trending films from around the world
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((group, i) => (
            <button
              key={group.id}
              onClick={() => setSelected(i)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                i === safeIndex
                  ? "border-brand bg-brand/15 text-white"
                  : "border-line bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white"
              )}
            >
              <span className="mr-1">{group.flag}</span>
              {group.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.15 }}
        >
          <MovieRow
            title={`${active.flag} ${active.label} films`}
            movies={active.movies}
            viewAllHref={active.viewAllHref}
          />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}