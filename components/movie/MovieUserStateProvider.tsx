"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";
import type { MovieStats } from "@/lib/movie-interactions";

interface MovieUserStateContextValue {
  stats: MovieStats | null;
  upvotedCommentIds: Set<string> | null;
}

const MovieUserStateContext = createContext<MovieUserStateContextValue>({
  stats: null,
  upvotedCommentIds: null,
});

export function MovieUserStateProvider({
  movieId,
  children,
}: {
  movieId: number;
  children: ReactNode;
}) {
  const { status, data: session } = useSession();
  const [state, setState] = useState<MovieUserStateContextValue>({
    stats: null,
    upvotedCommentIds: null,
  });

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) {
      return;
    }

    const controller = new AbortController();
    fetch(`/api/movies/${movieId}/user-state?recordView=1`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            authenticated?: boolean;
            stats?: MovieStats;
            upvotedCommentIds?: string[];
          } | null
        ) => {
          if (data?.authenticated && data.stats) {
            setState({
              stats: data.stats,
              upvotedCommentIds: new Set(data.upvotedCommentIds ?? []),
            });
          }
        }
      )
      .catch(() => {
        /* ignore aborted or transient errors */
      });

    return () => controller.abort();
  }, [movieId, status, session?.user?.id]);

  return (
    <MovieUserStateContext.Provider value={state}>
      {children}
    </MovieUserStateContext.Provider>
  );
}

export function useMovieUserState() {
  return useContext(MovieUserStateContext);
}
