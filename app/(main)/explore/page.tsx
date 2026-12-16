import type { Metadata } from "next";
import { Search } from "lucide-react";

import { getGenres, tmdb } from "@/lib/tmdb";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { Pagination } from "@/components/movie/CategoryTabs";
import { ExploreFilters } from "@/components/explore/ExploreFilters";
import { EmptyResult, LoadError } from "@/components/ui/StateMessages";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Explore Movies",
  description: "Filter movies by genre, year, rating range and sort order.",
};

interface SearchParams {
  genre?: string;
  year?: string;
  min_rating?: string;
  sort?: string;
  page?: string;
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Math.min(Number(sp.page) || 1, 500));

  const genreId = sp.genre ? Number(sp.genre) : undefined;
  const year = sp.year ? Number(sp.year) : undefined;
  const minRating = sp.min_rating ? Number(sp.min_rating) : undefined;
  const sort = sp.sort || "popularity.desc";

  const genresRes = await getGenres();

  let data;
  try {
    data = await tmdb.discoverMovies({
      with_genres: genreId,
      year,
      min_rating: minRating,
      sort_by: sort,
      page,
    });
  } catch {
    return (
      <div className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
        <LoadError message="Couldn't run your search right now." backHref="/movies" />
      </div>
    );
  }

  const activeGenre = genresRes.genres.find((g) => g.id === genreId)?.name;

  return (
    <div id="top" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/15 text-brand">
          <Search className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Explore <span className="text-gradient">cinema</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Combine filters to slice the catalog your way.
          </p>
        </div>
      </div>

      <div className="mb-8">
        <ExploreFilters genres={genresRes.genres} />
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {data.total_results > 0 ? `${data.total_results.toLocaleString()} movies` : "Results"}
          {activeGenre ? <span className="ml-2 text-brand">• {activeGenre}</span> : null}
          {year ? <span className="ml-2 text-zinc-400">• {year}</span> : null}
          {minRating ? (
            <span className="ml-2 text-zinc-400">• ≥ {minRating.toFixed(1)}</span>
          ) : null}
        </h2>
      </div>

      {data.results.length === 0 ? (
        <EmptyResult message="No movies match these filters. Try widening your search." />
      ) : (
        <>
          <MovieGrid movies={data.results} />
          <Pagination page={page} totalPages={data.total_pages} />
        </>
      )}
    </div>
  );
}