"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import type { Movie } from "@/types";
import { MovieRow } from "@/components/movie/MovieRow";

interface RecommendationPayload {
  movies: Movie[];
  genreId: number | null;
}

export function RecommendedForYou() {
  const { status } = useSession();
  const [data, setData] = useState<RecommendationPayload | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    const controller = new AbortController();

    fetch("/api/recommendations", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<RecommendationPayload>) : null))
      .then((payload) => {
        if (payload && payload.movies.length > 0) {
          setData(payload);
        }
      })
      .catch(() => {
        /* ignore aborted or transient failures */
      });

    return () => controller.abort();
  }, [status]);

  if (status !== "authenticated" || !data || data.movies.length === 0) {
    return null;
  }

  return (
    <MovieRow
      title="✨ Recommended for you"
      movies={data.movies}
      viewAllHref={data.genreId ? `/explore?genre=${data.genreId}` : "/explore"}
      subtitle="Picks based on your ratings & watchlist"
    />
  );
}
