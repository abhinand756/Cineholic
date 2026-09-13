import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hash } from "lucide-react";

import { tmdb } from "@/lib/tmdb";
import type { MovieResponse } from "@/types";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { Pagination } from "@/components/movie/CategoryTabs";
import { LoadError } from "@/components/ui/StateMessages";

interface RouteParams {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { id } = await params;
  try {
    const kw = await tmdb.movieKeywords(Number(id));
    const name =
      kw.keywords.find((k) => k.id === Number(id))?.name ?? `Keyword ${id}`;
    return { title: `#${name} movies` };
  } catch {
    return { title: "Keyword movies" };
  }
}

export default async function KeywordMoviesPage({ params, searchParams }: RouteParams) {
  const { id } = await params;
  const keywordId = Number(id);
  if (!keywordId) notFound();

  const page = Math.max(1, Math.min(Number((await searchParams).page) || 1, 500));

  let data: { name: string; list: MovieResponse };
  try {
    const [kw, list] = await Promise.all([
      tmdb.movieKeywords(keywordId),
      tmdb.keywordsMovies(keywordId, page),
    ]);
    data = {
      name: kw.keywords.find((k) => k.id === keywordId)?.name ?? `Keyword #${keywordId}`,
      list,
    };
  } catch {
    return <LoadError message="Couldn't load movies for this keyword." backHref="/movies" />;
  }

  return (
    <div id="top" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/15 text-brand">
          <Hash className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Keyword
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {data.name}
          </h1>
        </div>
      </div>

      {data.list.results.length === 0 ? (
        <p className="py-12 text-center text-zinc-600">
          No movies found for this keyword.
        </p>
      ) : (
        <>
          <MovieGrid movies={data.list.results} />
          <Pagination page={page} totalPages={data.list.total_pages} />
        </>
      )}
    </div>
  );
}