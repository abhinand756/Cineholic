"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MovieResponse, PersonSearchResponse } from "@/types";
import { SearchBox } from "@/components/SearchBox";
import { MovieGrid, MovieGridSkeleton } from "@/components/movie/MovieGrid";
import { PersonCard } from "@/components/person/PersonCard";
import { EmptyResult, LoadError } from "@/components/ui/StateMessages";

interface SearchResultPayload {
  query: string;
  page: number;
  movies: MovieResponse;
  people: PersonSearchResponse;
}

const MAX_CLIENT_CACHE = 50;

export function SearchWorkspace({
  initialQuery,
  initialPage,
  initialMovies,
  initialPeople,
  initialError,
}: {
  initialQuery: string;
  initialPage: number;
  initialMovies: MovieResponse | null;
  initialPeople: PersonSearchResponse | null;
  initialError: boolean;
}) {
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [movies, setMovies] = useState<MovieResponse | null>(initialMovies);
  const [people, setPeople] = useState<PersonSearchResponse | null>(initialPeople);

  const cacheRef = useRef<Map<string, SearchResultPayload>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  // Seed client cache with SSR payload if present
  useEffect(() => {
    if (initialQuery && initialMovies && initialPeople) {
      const key = `${initialQuery.toLowerCase()}::${initialPage}`;
      cacheRef.current.set(key, {
        query: initialQuery,
        page: initialPage,
        movies: initialMovies,
        people: initialPeople,
      });
    }
  }, [initialQuery, initialPage, initialMovies, initialPeople]);

  // Cleanup on unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const syncUrl = (nextQuery: string) => {
    if (typeof window === "undefined") return;
    const nextUrl = nextQuery
      ? `/search?q=${encodeURIComponent(nextQuery)}`
      : "/search";
    window.history.replaceState(null, "", nextUrl);
  };

  const runSearch = useCallback(async (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    setActiveQuery(trimmed);
    syncUrl(trimmed);

    // Abort any in-flight request to avoid race conditions
    abortRef.current?.abort();
    abortRef.current = null;

    if (trimmed.length < 2) {
      setLoading(false);
      setError(false);
      setMovies(null);
      setPeople(null);
      return;
    }

    const cacheKey = `${trimmed.toLowerCase()}::1`;
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setLoading(false);
      setError(false);
      setMovies(cached.movies);
      setPeople(cached.people);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(false);

    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(trimmed)}&page=1`,
        { signal: controller.signal }
      );
      if (!res.ok) {
        throw new Error(`Search failed (${res.status})`);
      }
      const data = (await res.json()) as SearchResultPayload;
      if (controller.signal.aborted) return;

      if (cacheRef.current.size >= MAX_CLIENT_CACHE) {
        const oldestKey = cacheRef.current.keys().next().value;
        if (oldestKey) cacheRef.current.delete(oldestKey);
      }
      cacheRef.current.set(cacheKey, data);

      setMovies(data.movies);
      setPeople(data.people);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(true);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const hasResults =
    (movies?.results.length ?? 0) > 0 || (people?.results.length ?? 0) > 0;

  return (
    <>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Find your next <span className="text-gradient">favorite</span> movie
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Search the TMDB catalog of 900,000+ titles.
        </p>
        <div className="mt-6">
          <SearchBox
            autoFocus
            value={initialQuery}
            onDebouncedSearch={runSearch}
          />
        </div>
      </div>

      {!activeQuery ? (
        <div className="py-16 text-center text-sm text-zinc-600">
          Start typing to search for movies or actors
        </div>
      ) : activeQuery.length < 2 ? (
        <div className="py-16 text-center text-sm text-zinc-600">
          Type at least 2 characters to search
        </div>
      ) : loading ? (
        <MovieGridSkeleton count={18} />
      ) : error ? (
        <LoadError message={`We couldn't search for "${activeQuery}".`} />
      ) : !hasResults ? (
        <EmptyResult
          title="No results found"
          message={`Nothing matched "${activeQuery}". Try a different title.`}
        />
      ) : (
        <div className="space-y-12">
          {people && people.results.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold">
                People
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {people.total_results.toLocaleString()} matches
                </span>
              </h2>
              <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
                {people.results.slice(0, 14).map((person) => (
                  <PersonCard key={person.id} person={person} />
                ))}
              </div>
            </section>
          )}

          {movies && movies.results.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold">
                Movies
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {movies.total_results.toLocaleString()} matches
                </span>
              </h2>
              <MovieGrid movies={movies.results} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
