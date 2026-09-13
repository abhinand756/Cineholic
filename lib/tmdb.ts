import "server-only";

import { cache } from "react";
import https from "https";
import type {
  Category,
  CollectionDetails,
  Credits,
  Genre,
  KeywordsResult,
  MovieDetails,
  MovieResponse,
  PersonDetails,
  PersonMovieCredits,
  PersonSearchResponse,
  Video,
} from "@/types";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TTL_MS = 60 * 60 * 1000; // 1 hour

const userAgent = "Cineholic/1.0 (movie recommendation app; +https://cineholic.app)";

// In-process cache so repeated / page-parallel lookups share one request.
const cacheStore = new Map<string, { data: unknown; expires: number }>();

// Reuse TLS connections: TMDB's edge resets concurrent new handshakes
// (ECONNRESET), so one warm keep-alive socket avoid most of those.
const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 6,
  timeout: 15_000,
});

const MAX_ATTEMPTS = 4;

function getApiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key || key === "your_tmdb_api_key_here") {
    throw new Error(
      "TMDB_API_KEY is not configured. Add it to your .env.local file."
    );
  }
  return key;
}

/**
 * TMDB rejects Node's undici `fetch` (TLS fingerprint / header filtering),
 * returning ECONNRESET, and also periodically resets parallel TLS handshakes.
 * Use Node's https client on a shared keep-alive agent, and retry transient
 * network errors with backoff.
 */
function requestJson<T>(url: string, tryNumber = 1): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const parsed = new URL(url);

    const req = https.get(
      {
        hostname: parsed.hostname,
        path: `${parsed.pathname}${parsed.search}`,
        headers: {
          "User-Agent": userAgent,
          Accept: "application/json",
        },
        timeout: 15_000,
        agent,
      },
      (res) => {
        let body = "";

        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(body) as T);
            } catch {
              reject(new Error(`Invalid JSON response from TMDB (${res.statusCode})`));
            }
          } else {
            reject(
              new Error(`TMDB API error (${res.statusCode}) for ${parsed.pathname}`)
            );
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("TMDB request timed out"));
    });
    req.on("error", (err) => {
      const code = (err as NodeJS.ErrnoException).code;
      const transient =
        code === "ECONNRESET" ||
        code === "ETIMEDOUT" ||
        code === "ECONNREFUSED" ||
        code === "EAI_AGAIN" ||
        code === "ECONNABORTED";

      if (transient && tryNumber < MAX_ATTEMPTS) {
        const delay = tryNumber * 150 + Math.random() * 100;
        setTimeout(() => {
          requestJson<T>(url, tryNumber + 1).then(resolve, reject);
        }, delay);
      } else {
        reject(err);
      }
    });
  });
}

async function fetchFromTmdb<T>(
  path: string,
  params: Record<string, string> = {}
): Promise<T> {
  const searchParams = new URLSearchParams({
    api_key: getApiKey(),
    language: "en-US",
    ...params,
  });

  const url = `${TMDB_BASE_URL}${path}?${searchParams.toString()}`;

  const cached = cacheStore.get(url);
  if (cached && cached.expires > Date.now()) {
    return cached.data as T;
  }

  const data = await requestJson<T>(url);
  cacheStore.set(url, { data, expires: Date.now() + TTL_MS });
  return data;
}

export const tmdb = {
  trending: (timeWindow: "day" | "week" = "week", page = 1) =>
    fetchFromTmdb<MovieResponse>(`/trending/movie/${timeWindow}`, {
      page: String(page),
    }),

  byCategory: (category: Category, page = 1) =>
    fetchFromTmdb<MovieResponse>(`/movie/${category}`, { page: String(page) }),

  movieDetails: (id: number | string) =>
    fetchFromTmdb<MovieDetails>(`/movie/${id}`, {
      append_to_response:
        "credits,videos,recommendations,similar,keywords,release_dates,watch/providers,images,reviews",
    }),

  movieCredits: (id: number | string) =>
    fetchFromTmdb<Credits>(`/movie/${id}/credits`),

  moviesByGenre: (genreId: number | string, page = 1, sortBy = "popularity.desc") =>
    fetchFromTmdb<MovieResponse>(`/discover/movie`, {
      with_genres: String(genreId),
      page: String(page),
      sort_by: sortBy,
    }),

  genres: () => fetchFromTmdb<{ genres: Genre[] }>("/genre/movie/list"),

  searchMovies: (query: string, page = 1) =>
    fetchFromTmdb<MovieResponse>("/search/movie", {
      query,
      page: String(page),
    }),

  videos: (id: number | string) =>
    fetchFromTmdb<{ id: number; results: Video[] }>(`/movie/${id}/videos`),

  person: (id: number | string) =>
    fetchFromTmdb<PersonDetails>(`/person/${id}`),

  personMovieCredits: (id: number | string) =>
    fetchFromTmdb<PersonMovieCredits>(`/person/${id}/movie_credits`),

  searchPeople: (query: string, page = 1) =>
    fetchFromTmdb<PersonSearchResponse>("/search/person", {
      query,
      page: String(page),
    }),

  peopleByCategory: (category: "popular" | "trending", page = 1) =>
    category === "trending"
      ? fetchFromTmdb<PersonSearchResponse>(`/trending/person/week`, {
          page: String(page),
        })
      : fetchFromTmdb<PersonSearchResponse>(`/person/popular`, {
          page: String(page),
        }),

  collectionDetails: (id: number | string) =>
    fetchFromTmdb<CollectionDetails>(`/collection/${id}`),

  movieKeywords: (id: number | string) =>
    fetchFromTmdb<KeywordsResult>(`/movie/${id}/keywords`),

  keywordsMovies: (keywordId: number | string, page = 1) =>
    fetchFromTmdb<MovieResponse>(`/keyword/${keywordId}/movies`, {
      page: String(page),
    }),

  discoverMovies: (
    filters: {
      with_genres?: number | number[];
      sort_by?: string;
      year?: number;
      min_rating?: number;
      page?: number;
      with_original_language?: string;
    } = {}
  ) => {
    const params: Record<string, string> = {
      page: String(filters.page ?? 1),
      sort_by: filters.sort_by ?? "popularity.desc",
    };
    if (filters.with_genres !== undefined) {
      const genres = Array.isArray(filters.with_genres)
        ? filters.with_genres
        : [filters.with_genres];
      if (genres.length > 0) params.with_genres = genres.join(",");
    }
    if (filters.with_original_language) {
      params.with_original_language = filters.with_original_language;
    }
    if (filters.year) params.primary_release_year = String(filters.year);
    if (filters.min_rating) params["vote_average.gte"] = String(filters.min_rating);
    return fetchFromTmdb<MovieResponse>("/discover/movie", params);
  },
};

/** Memoized per-request so generateMetadata and the page share one fetch. */
export const getMovie = cache((id: number | string) => tmdb.movieDetails(id));