import { Suspense } from "react";
import { Film } from "lucide-react";

import { getGenres, tmdb } from "@/lib/tmdb";
import type { Genre, MovieResponse } from "@/types";
import { HeroBanner } from "@/components/home/HeroBanner";
import { RecommendedForYou } from "@/components/home/RecommendedForYou";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GenreChips } from "@/components/movie/GenreChips";
import { MovieRow } from "@/components/movie/MovieRow";
import { MovieRowSkeleton } from "@/components/movie/MovieRowSkeleton";
import { CINEMA_GROUPS } from "@/lib/cinema";
import { WorldCinema } from "@/components/movie/WorldCinema";

export const revalidate = 3600;

const EMPTY_MOVIES: MovieResponse = {
  page: 1,
  results: [],
  total_pages: 1,
  total_results: 0,
};

async function safeFetch<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [trending, popular, topRated, nowPlaying, upcoming, genreList] =
    await Promise.all([
      safeFetch(() => tmdb.trending("week"), EMPTY_MOVIES),
      safeFetch(() => tmdb.byCategory("popular"), EMPTY_MOVIES),
      safeFetch(() => tmdb.byCategory("top_rated"), EMPTY_MOVIES),
      safeFetch(() => tmdb.byCategory("now_playing"), EMPTY_MOVIES),
      safeFetch(() => tmdb.byCategory("upcoming"), EMPTY_MOVIES),
      safeFetch(() => getGenres(), { genres: [] }),
    ]);

  const heroMovies = trending.results.slice(0, 7).filter((m) => m.backdrop_path);

  const hasAnyData =
    trending.results.length > 0 || popular.results.length > 0;

  if (!hasAnyData) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
        <Film className="h-16 w-16 text-zinc-700" />
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">
          Welcome to <span className="text-brand">Cineholic</span>
        </h1>
        <p className="mt-3 max-w-md text-zinc-500">
          We&apos;re having trouble loading movie data right now. Please try
          refreshing in a few seconds — your API key may also need to be
          configured.
        </p>
      </div>
    );
  }

  return (
    <div>
      {heroMovies.length > 0 && <HeroBanner movies={heroMovies} />}

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {trending.results.length > 0 && (
          <Suspense fallback={<MovieRowSkeleton />}>
            <MovieRow
              title="🔥 Trending This Week"
              movies={trending.results.slice(0, 20)}
              viewAllHref="/movies"
            />
          </Suspense>
        )}

        {popular.results.length > 0 && (
          <Suspense fallback={<MovieRowSkeleton />}>
            <MovieRow
              title="🎬 Most Popular"
              movies={popular.results.slice(0, 20)}
              viewAllHref="/movies?category=popular"
            />
          </Suspense>
        )}

        {topRated.results.length > 0 && (
          <Suspense fallback={<MovieRowSkeleton />}>
            <MovieRow
              title="⭐ Top Rated of All Time"
              movies={topRated.results.slice(0, 20)}
              viewAllHref="/movies?category=top_rated"
            />
          </Suspense>
        )}

        {nowPlaying.results.length > 0 && (
          <Suspense fallback={<MovieRowSkeleton />}>
            <MovieRow
              title="📽️ Now Playing in Theaters"
              movies={nowPlaying.results.slice(0, 20)}
              viewAllHref="/movies?category=now_playing"
            />
          </Suspense>
        )}

        {upcoming.results.length > 0 && (
          <Suspense fallback={<MovieRowSkeleton />}>
            <MovieRow
              title="🕒 Coming Soon"
              movies={upcoming.results.slice(0, 20)}
              viewAllHref="/movies?category=upcoming"
            />
          </Suspense>
        )}

        <RecommendedForYou />

        <Suspense fallback={<MovieRowSkeleton />}>
          <WorldCinemaSection />
        </Suspense>

        {genreList.genres.length > 0 && (
          <section>
            <SectionHeader
              title="Browse by Genre"
              subtitle="Explore movies across every category"
              viewAllHref="/movies"
            />
            <GenreChips genres={genreList.genres.slice(0, 18)} />
          </section>
        )}

        <Suspense fallback={<MovieRowSkeleton />}>
          <GenreSpotlight genres={genreList.genres} />
        </Suspense>
      </div>
    </div>
  );
}

async function WorldCinemaSection() {
  const groups = await Promise.all(
    CINEMA_GROUPS.map(async (group) => {
      let movies: MovieResponse["results"] = [];
      try {
        const data = await tmdb.discoverMovies({
          with_original_language: group.languages.join("|"),
          sort_by: "popularity.desc",
          page: 1,
        });
        movies = data.results.slice(0, 20);
      } catch {
        movies = [];
      }
      return {
        ...group,
        movies,
        viewAllHref: `/movies?language=${group.languages.join(",")}`,
      };
    })
  );
  return <WorldCinema groups={groups} />;
}

async function GenreSpotlight({ genres }: { genres: Genre[] }) {
  const list = genres.length > 0 ? genres : (await safeFetch(() => getGenres(), { genres: [] })).genres;
  const spotlightGenres = list.filter((g) => [28, 18, 35, 16, 53, 878].includes(g.id));

  const rows = await Promise.all(
    spotlightGenres.map(async (genre) => {
      try {
        const data = await tmdb.moviesByGenre(genre.id, 1);
        return { genre, movies: data.results.slice(0, 15) };
      } catch {
        return null;
      }
    })
  );

  const validRows = rows.filter(
    (r): r is NonNullable<typeof r> => r !== null && r.movies.length > 0
  );

  return (
    <div className="space-y-14">
      {validRows.map(({ genre, movies }) => (
        <MovieRow
          key={genre.id}
          title={`${genre.name} Movies`}
          movies={movies}
          viewAllHref={`/genre/${genre.id}`}
        />
      ))}
    </div>
  );
}
