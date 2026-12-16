import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import type { MovieResponse, PersonSearchResponse } from "@/types";

const EMPTY_MOVIES: MovieResponse = {
  page: 1,
  results: [],
  total_pages: 1,
  total_results: 0,
};

const EMPTY_PEOPLE: PersonSearchResponse = {
  page: 1,
  results: [],
  total_pages: 1,
  total_results: 0,
};

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
};

// GET /api/search?q=...&page=...
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const page = Math.max(1, Math.min(Number(searchParams.get("page")) || 1, 500));

  if (query.length < 2) {
    return NextResponse.json(
      {
        query,
        page,
        movies: EMPTY_MOVIES,
        people: EMPTY_PEOPLE,
      },
      { headers: CACHE_HEADERS }
    );
  }

  try {
    const [movies, people] = await Promise.all([
      tmdb.searchMovies(query, page),
      page === 1 ? tmdb.searchPeople(query, 1) : Promise.resolve(EMPTY_PEOPLE),
    ]);

    return NextResponse.json(
      { query, page, movies, people },
      { headers: CACHE_HEADERS }
    );
  } catch (error) {
    console.error("Error searching TMDB:", error);
    return NextResponse.json(
      { error: `We couldn't search for "${query}".` },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
