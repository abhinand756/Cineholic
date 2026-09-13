import type { Metadata } from "next";
import { Suspense } from "react";

import { tmdb } from "@/lib/tmdb";
import { SearchBox } from "@/components/SearchBox";
import { MovieGrid, MovieGridSkeleton } from "@/components/movie/MovieGrid";
import { PersonCard } from "@/components/person/PersonCard";
import { EmptyResult, LoadError } from "@/components/ui/StateMessages";

export const metadata: Metadata = {
  title: "Search Movies",
};

interface SearchParams {
  q?: string;
  page?: string;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, page: pageParam } = await searchParams;
  const query = q?.trim();
  const page = Math.max(1, Math.min(Number(pageParam) || 1, 500));

  return (
    <div className="mx-auto w-full px-4 py-10 sm:px-6 lg:px-8 xl:px-12">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Find your next <span className="text-gradient">favorite</span> movie
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Search the TMDB catalog of 900,000+ titles.
        </p>
        <div className="mt-6">
          <SearchBox autoFocus />
        </div>
      </div>

      {query ? (
        <Suspense key={query + page} fallback={<MovieGridSkeleton count={18} />}>
          <SearchResults query={query} page={page} />
        </Suspense>
      ) : (
        <div className="py-16 text-center text-sm text-zinc-600">
          Start typing to search for movies or actors, for example{" "}
          <span className="font-medium text-zinc-400">
            &ldquo;Inception&rdquo;, &ldquo;Interstellar&rdquo;,
            &ldquo;Christopher Nolan&rdquo;
          </span>
          …
        </div>
      )}
    </div>
  );
}

async function SearchResults({ query, page }: { query: string; page: number }) {
  let movieData;
  let personData;
  try {
    [movieData, personData] = await Promise.all([
      tmdb.searchMovies(query, page),
      tmdb.searchPeople(query, 1),
    ]);
  } catch {
    return <LoadError message={`We couldn't search for "${query}".`} />;
  }

  if (movieData.results.length === 0 && personData.results.length === 0) {
    return (
      <EmptyResult
        title="No results found"
        message={`Nothing matched "${query}". Try a different title.`}
      />
    );
  }

  return (
    <div className="space-y-12">
      {personData.results.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold">
            People
            <span className="ml-2 text-sm font-normal text-zinc-500">
              {personData.total_results.toLocaleString()} matches
            </span>
          </h2>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {personData.results.slice(0, 14).map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        </section>
      )}

      {movieData.results.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold">
            Movies
            <span className="ml-2 text-sm font-normal text-zinc-500">
              {movieData.total_results.toLocaleString()} matches
            </span>
          </h2>
          <MovieGrid movies={movieData.results} />
        </section>
      )}
    </div>
  );
}