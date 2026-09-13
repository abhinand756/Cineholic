import type { Metadata } from "next";
import { tmdb } from "@/lib/tmdb";
import { CATEGORY_CONFIG, type Category, type MovieResponse } from "@/types";
import { CategoryTabs, Pagination } from "@/components/movie/CategoryTabs";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { EmptyResult } from "@/components/ui/StateMessages";
import { labelForLanguages, mergeMovieLists } from "@/lib/cinema";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Browse Movies",
  description: "All movies — popular, top rated, now playing and upcoming.",
};

const EMPTY: MovieResponse = {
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

interface SearchParams {
  category?: string;
  page?: string;
  language?: string;
}

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { category: categoryParam, page: pageParam, language: languageParam } = await searchParams;
  const category: Category =
    categoryParam && categoryParam in CATEGORY_CONFIG
      ? (categoryParam as Category)
      : "popular";
  const page = Math.max(1, Math.min(Number(pageParam) || 1, 500));

  const languages = (languageParam ?? "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);

  let data: MovieResponse;
  let languageLabel: string | null = null;
  if (languages.length > 0) {
    const responses = await Promise.all(
      languages.map((language) =>
        safeFetch(
          () =>
            tmdb.discoverMovies({
              with_original_language: language,
              sort_by: "popularity.desc",
              page,
            }),
          EMPTY
        )
      )
    );
    const results = mergeMovieLists(responses.map((r) => r.results));
    data = {
      page,
      results: results.slice(0, 20),
      total_pages: Math.max(...responses.map((r) => r.total_pages)),
      total_results: Math.max(...responses.map((r) => r.total_results)),
    };
    languageLabel = labelForLanguages(languages);
  } else {
    data = await safeFetch(() => tmdb.byCategory(category, page), EMPTY);
  }

  const config = CATEGORY_CONFIG[category];

  if (data.results.length === 0) {
    return (
      <div id="top" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">
            {languageLabel ?? config.label} <span className="text-brand">Movies</span>
          </h1>
          <p className="mt-2 text-zinc-400">{config.description}</p>
        </div>
        {!languageLabel && <CategoryTabs />}
        <EmptyResult />
      </div>
    );
  }

  return (
    <div id="top" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {languageLabel ?? config.label} <span className="text-brand">Movies</span>
          </h1>
          <p className="mt-2 text-zinc-400">{config.description}</p>
        </div>
        {!languageLabel && <CategoryTabs />}
      </div>

      <MovieGrid movies={data.results} />

      <Pagination page={page} totalPages={data.total_pages} />
    </div>
  );
}