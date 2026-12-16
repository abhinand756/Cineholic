"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Star, Clock } from "lucide-react";

import { backdropImage, formatRuntime } from "@/lib/movie-utils";
import type { Movie, MovieDetails } from "@/types";
import { CdnImage } from "@/components/ui/CdnImage";

const AUTOPLAY_DELAY = 5000;

export function HeroBanner({
  movies,
  detailsMap,
}: {
  movies: Movie[];
  detailsMap?: Record<number, MovieDetails>;
}) {
  const [current, setCurrent] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<Set<number>>(() => new Set([0]));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const markVisited = useCallback((index: number) => {
    setVisitedSlides((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const goTo = useCallback((index: number) => {
    const normalized = (index + movies.length) % movies.length;
    markVisited(normalized);
    setCurrent(normalized);
  }, [movies.length, markVisited]);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((c) => {
        const nextIndex = (c + 1) % movies.length;
        markVisited(nextIndex);
        return nextIndex;
      });
    }, AUTOPLAY_DELAY);
  }, [movies.length, markVisited]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const active = movies[current];

  return (
    <section
      className="relative -mt-16 h-[100vh] min-h-[560px] w-full overflow-hidden"
      onMouseEnter={() => timerRef.current && clearInterval(timerRef.current)}
      onMouseLeave={startTimer}
    >
      <AnimatePresence mode="popLayout">
        {movies.map((movie, i) => {
          if (i !== current && !visitedSlides.has(i)) return null;
          return (
            <motion.div
              key={movie.id}
              initial={
                i === current ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }
              }
              animate={
                i === current
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 1.02 }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className={`absolute inset-0 ${i === current ? "pointer-events-auto" : "pointer-events-none"}`}
            >
              {movie.backdrop_path ? (
                <CdnImage
                  src={backdropImage(movie.backdrop_path, "w1280")}
                  alt={movie.title}
                  fill
                  preload={i === 0}
                  sizes="(min-width: 1920px) 1920px, 100vw"
                  srcSetWidths={[780, 1280]}
                  className="object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-surface-2 to-surface" />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-28 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand">
                Trending Now
              </span>
              <div className="flex items-center gap-1.5 text-sm text-zinc-300">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <span className="font-semibold">
                  {active.vote_average.toFixed(1)}
                </span>
                <span className="text-zinc-500">
                  {active.vote_count.toLocaleString()} votes
                </span>
              </div>
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {active.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-400">
              <span>{active.release_date?.slice(0, 4)}</span>
              {detailsMap?.[active.id]?.runtime ? (
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatRuntime(detailsMap[active.id].runtime)}
                </span>
              ) : null}
              {detailsMap?.[active.id]?.genres?.length ? (
                <span className="flex gap-2">
                  {detailsMap[active.id].genres.slice(0, 3).map((g) => (
                    <span
                      key={g.id}
                      className="rounded-full border border-line bg-white/5 px-2.5 py-0.5 text-xs"
                    >
                      {g.name}
                    </span>
                  ))}
                </span>
              ) : null}
            </div>

            <p className="mt-4 line-clamp-3 max-w-xl text-base leading-relaxed text-zinc-300">
              {active.overview}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/movies/${active.id}`}
                prefetch={false}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-white shadow-xl shadow-brand/30 transition-all hover:bg-brand-dim active:scale-[0.97]"
              >
                <Play className="h-5 w-5 fill-white" />
                More Details
              </Link>
              <Link
                href={`/movies/${active.id}#comments`}
                prefetch={false}
                className="glass inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-7 font-medium text-white transition-all hover:bg-white/10 active:scale-[0.97]"
              >
                Reviews & Ratings
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Arrows */}
      <button
        onClick={() => goTo(current - 1)}
        aria-label="Previous movie"
        className="absolute left-4 bottom-8 z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:bg-black/70 sm:flex"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={() => goTo(current + 1)}
        aria-label="Next movie"
        className="absolute right-4 bottom-8 z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:bg-black/70 sm:flex"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0">
        {movies.slice(0, 6).map((movie, i) => (
          <button
            key={movie.id}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="group relative flex items-center rounded-full px-[4px] py-[9px]"
          >
            <span
              className={`block h-1.5 overflow-hidden rounded-full bg-white/20 transition-all duration-300 ${
                i === current ? "w-6" : "w-1.5"
              }`}
            >
              {i === current && (
                <motion.span
                  key={current}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: AUTOPLAY_DELAY / 1000, ease: "linear" }}
                  className="block h-full rounded-full bg-brand"
                />
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}