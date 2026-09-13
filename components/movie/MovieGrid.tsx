"use client";

import { motion } from "framer-motion";
import type { Movie } from "@/types";
import { MovieCard } from "@/components/movie/MovieCard";
import { SkeletonGrid } from "@/components/skeletons/primitives";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

export function MovieGrid({
  movies,
  className = "",
}: {
  movies: Movie[];
  className?: string;
}) {
  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-24 text-center">
        <p className="text-lg font-medium text-zinc-400">No movies found</p>
        <p className="mt-1 text-sm text-zinc-600">Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className={`grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(215px,1fr))] ${className}`}
    >
      {movies.map((movie, i) => (
        <MovieCard key={movie.id} movie={movie} index={i} />
      ))}
    </motion.div>
  );
}

export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return <SkeletonGrid count={count} />;
}