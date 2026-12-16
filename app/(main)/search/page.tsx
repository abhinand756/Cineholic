import type { Metadata } from "next";

import { tmdb } from "@/lib/tmdb";
import { SearchWorkspace } from "@/components/search/SearchWorkspace";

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
  const query = q?.trim() ?? "";
  const page = Math.max(1, Math.min(Number(pageParam) || 1, 500));

  let movieData = null;
  let personData = null;
  let hasError = false;

  if (query.length >= 2) {
    try {
      [movieData, personData] = await Promise.all([
        tmdb.searchMovies(query, page),
        page === 1
          ? tmdb.searchPeople(query, 1)
          : Promise.resolve({
              page: 1,
              results: [],
              total_pages: 1,
              total_results: 0,
            }),
      ]);
    } catch {
      hasError = true;
    }
  }

  return (
    <div className="mx-auto w-full px-4 py-10 sm:px-6 lg:px-8 xl:px-12">
      <SearchWorkspace
        initialQuery={query}
        initialPage={page}
        initialMovies={movieData}
        initialPeople={personData}
        initialError={hasError}
      />
    </div>
  );
}
