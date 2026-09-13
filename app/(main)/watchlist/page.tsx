import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bookmark } from "lucide-react";

import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import WatchlistItem from "@/models/WatchlistItem";
import { tmdb } from "@/lib/tmdb";
import type { Movie } from "@/types";
import { MovieGrid } from "@/components/movie/MovieGrid";

export const metadata: Metadata = {
  title: "My Watchlist",
};

export default async function WatchlistPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/watchlist");

  await connectToDatabase();
  const items = await WatchlistItem.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(24)
    .lean();

  const movies: Movie[] = (
    await Promise.all(
      items.map(async (item) => {
        try {
          const movie = await tmdb.movieDetails(item.movieId);
          return {
            id: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            backdrop_path: movie.backdrop_path,
            overview: movie.overview,
            release_date: movie.release_date,
            vote_average: movie.vote_average,
            vote_count: movie.vote_count,
            genre_ids: movie.genres.map((g) => g.id),
            adult: movie.adult,
            original_language: movie.original_language,
            original_title: movie.original_title,
            popularity: movie.popularity,
            video: movie.video,
          };
        } catch {
          return null;
        }
      })
    )
  ).filter((m): m is Movie => m !== null);

  return (
    <div className="mx-auto w-full px-4 py-10 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-8">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight">
          <Bookmark className="h-8 w-8 text-brand" />
          My Watchlist
        </h1>
        <p className="mt-2 text-zinc-400">
          {movies.length > 0
            ? `${movies.length} movie${movies.length === 1 ? "" : "s"} saved for later`
            : "Save movies you want to watch later."}
        </p>
      </div>

      {movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line py-24 text-center">
          <Bookmark className="h-12 w-12 text-zinc-700" />
          <p className="mt-4 text-zinc-500">
            Your watchlist is empty. Browse movies and hit the bookmark button.
          </p>
          <Link
            href="/movies"
            className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dim"
          >
            Discover movies
          </Link>
        </div>
      ) : (
        <MovieGrid movies={movies} />
      )}
    </div>
  );
}