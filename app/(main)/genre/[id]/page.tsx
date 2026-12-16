import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGenres, tmdb } from "@/lib/tmdb";
import type { Genre } from "@/types";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { Pagination } from "@/components/movie/CategoryTabs";
import { EmptyResult, LoadError } from "@/components/ui/StateMessages";

interface RouteParams {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { id } = await params;
  const genreId = Number(id);
  if (!genreId) return { title: "Genre" };

  try {
    const { genres } = await getGenres();
    const genre = genres.find((g) => g.id === genreId);
    return {
      title: genre ? `${genre.name} Movies` : "Genre",
    };
  } catch {
    return { title: "Genre" };
  }
}

export default async function GenrePage({ params, searchParams }: RouteParams) {
  const { id } = await params;
  const genreId = Number(id);
  if (!genreId) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.min(Number(pageParam) || 1, 500));

  let genres: Genre[] = [];
  let data;
  try {
    const [genreList, movieData] = await Promise.all([
      getGenres(),
      tmdb.moviesByGenre(genreId, page),
    ]);
    genres = genreList.genres;
    data = movieData;
  } catch {
    return <LoadError />;
  }

  const genre = genres.find((g) => g.id === genreId);
  if (!genre) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">
          {genre.name} <span className="text-brand">Movies</span>
        </h1>
        <p className="mt-2 text-zinc-400">
          {data.total_results.toLocaleString()} movies in this genre
        </p>
      </div>

      {data.results.length === 0 ? (
        <EmptyResult />
      ) : (
        <>
          <MovieGrid movies={data.results} />
          <Pagination page={page} totalPages={data.total_pages} />
        </>
      )}
    </div>
  );
}