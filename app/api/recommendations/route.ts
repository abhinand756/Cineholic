import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Rating from "@/models/Rating";
import WatchlistItem from "@/models/WatchlistItem";
import { tmdb } from "@/lib/tmdb";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (!userId) {
    return NextResponse.json(
      { movies: [], genreId: null },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    await connectToDatabase();

    const [ratings, watchlist] = await Promise.all([
      Rating.find({ userId }).sort({ createdAt: -1 }).limit(6).select("movieId").lean(),
      WatchlistItem.find({ userId }).sort({ createdAt: -1 }).limit(6).select("movieId").lean(),
    ]);

    const ids = [
      ...new Set([
        ...ratings.map((r) => r.movieId),
        ...watchlist.map((w) => w.movieId),
      ]),
    ].slice(0, 10);

    if (ids.length === 0) {
      return NextResponse.json(
        { movies: [], genreId: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const genreCount = new Map<number, number>();
    const summaries = await Promise.all(
      ids.map((id) =>
        tmdb
          .movieSummary(id)
          .then((m) => m.genres)
          .catch(() => [])
      )
    );
    summaries.forEach((genres) =>
      genres.forEach((g) => genreCount.set(g.id, (genreCount.get(g.id) ?? 0) + 1))
    );

    if (genreCount.size === 0) {
      return NextResponse.json(
        { movies: [], genreId: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const topGenre = [...genreCount.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const data = await tmdb.discoverMovies({ with_genres: topGenre });

    return NextResponse.json(
      {
        movies: data.results.slice(0, 20),
        genreId: topGenre,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Error loading personalized recommendations:", error);
    return NextResponse.json(
      { movies: [], genreId: null },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
