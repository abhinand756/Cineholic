"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

import { posterImage } from "@/lib/movie-utils";
import type { Movie } from "@/types";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { CdnImage } from "@/components/ui/CdnImage";

interface MovieCardProps {
  movie: Movie;
  index?: number;
  className?: string;
}

export function MovieCard({ movie, index = 0, className }: MovieCardProps) {
  const poster = posterImage(movie.poster_path, "w342");
  const year = movie.release_date?.slice(0, 4) || "—";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.6) }}
      className={className}
    >
      <Link href={`/movies/${movie.id}`} prefetch={false} className="group block">
        <div className="relative overflow-hidden rounded-2xl border border-line/50 bg-surface transition-all duration-300 group-hover:border-white/15 group-hover:shadow-2xl group-hover:shadow-black/60 group-hover:-translate-y-1">
          <div className="relative aspect-[2/3] w-full overflow-hidden">
            {poster ? (
              <CdnImage
                src={poster}
                alt={movie.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                srcSetWidths={[185, 342, 500]}
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
                <span className="px-6 text-center text-2xl font-extrabold tracking-tight text-zinc-600">
                  {movie.title}
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="absolute inset-x-3 bottom-3 transition-all duration-300">
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
                {movie.title}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">{year}</p>
            </div>

            <div className="absolute left-2.5 top-2.5">
              <div className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm">
                <RatingBadge value={movie.vote_average} size="sm" />
              </div>
            </div>

            <div className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
              <Plus className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}