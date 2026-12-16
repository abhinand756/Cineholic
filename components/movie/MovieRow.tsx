"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Movie } from "@/types";
import { MovieCard } from "@/components/movie/MovieCard";

interface MovieRowProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  viewAllHref?: string;
}

export function MovieRow({ title, subtitle, movies, viewAllHref }: MovieRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (movies.length === 0) return null;

  return (
    <section className="group/row relative">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-zinc-400">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            prefetch={false}
            className="shrink-0 text-sm font-medium text-zinc-400 transition-colors hover:text-brand"
          >
            View all
          </Link>
        )}
      </div>

      <div className="relative">
        <div
          ref={scrollerRef}
          className="no-scrollbar smooth-scroll -mx-4 flex snap-x gap-5 overflow-x-auto scroll-px-4 px-4 pb-2"
        >
          {movies.map((movie, i) => (
            <div
              key={movie.id}
              className="w-[165px] flex-shrink-0 snap-start sm:w-[190px] md:w-[210px] lg:w-[225px]"
            >
              <MovieCard movie={movie} index={i} />
            </div>
          ))}
        </div>

        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="absolute -left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/70 opacity-0 backdrop-blur transition-all duration-200 hover:bg-black group-hover/row:opacity-100 lg:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="absolute -right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/70 opacity-0 backdrop-blur transition-all duration-200 hover:bg-black group-hover/row:opacity-100 lg:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

export async function MovieRowFetch({
  title,
  fetchFn,
  viewAllHref,
}: {
  title: string;
  fetchFn: () => Promise<{ results: Movie[] }>;
  viewAllHref?: string;
}) {
  const data = await fetchFn();
  return <MovieRow title={title} movies={data.results} viewAllHref={viewAllHref} />;
}