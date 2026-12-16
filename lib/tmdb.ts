import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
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
const USER_AGENT = "Cineholic/1.0 (movie recommendation app; +https://cineholic.app)";

// Cache durations (in seconds) aligned with data volatility
export const TMDB_TTL = {
  SEARCH: 1800, // 30 minutes
  LISTING: 3600, // 1 hour (trending, popular, now_playing, discover, people)
  UPCOMING: 21600, // 6 hours
  DETAILS: 21600, // 6 hours (movie details, credits, videos, collections, recommendations)
  STATIC: 86400, // 24 hours (top_rated, genres, actor details/credits, movie summary)
} as const;

const CATEGORY_TTL: Record<Category, number> = {
  popular: TMDB_TTL.LISTING,
  now_playing: TMDB_TTL.LISTING,
  upcoming: TMDB_TTL.UPCOMING,
  top_rated: TMDB_TTL.STATIC,
};

// Bounded in-process fallback cache & in-flight deduplication within a single worker
const MAX_MEM_CACHE_ENTRIES = 300;
const memCache = new Map<string, { data: unknown; expires: number }>();
const inFlight = new Map<string, Promise<unknown>>();

// Reuse TLS connections: TMDB's edge resets concurrent new handshakes
// (ECONNRESET), and IPv6 connections can stall/reset in some environments,
// so a warm IPv4 keep-alive pool avoids most of those.
const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 6,
  timeout: 8_000,
});

const MAX_ATTEMPTS = 3;

function getApiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key || key === "your_tmdb_api_key_here") {
    throw new Error(
      "TMDB_API_KEY is not configured. Add it to your .env.local file."
    );
  }
  return key;
}

class TmdbHttpError extends Error {
  status: number;
  retryAfterMs?: number;

  constructor(status: number, pathname: string, retryAfterMs?: number) {
    super(`TMDB API error (${status}) for ${pathname}`);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

function parseRetryAfterMs(headerValue: string | string[] | undefined): number | undefined {
  if (!headerValue) return undefined;
  const raw = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(seconds * 1000, 2000);
  }
  return undefined;
}

/**
 * TMDB rejects Node's undici `fetch` (TLS fingerprint / header filtering),
 * returning ECONNRESET, and also periodically resets parallel TLS handshakes.
 * Use Node's https client on a shared keep-alive agent, and retry transient
 * network errors or 429/503 responses with bounded backoff.
 */
function requestJson<T>(url: string, tryNumber = 1): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const parsed = new URL(url);

    const retryOrReject = (err: Error, delayMs?: number) => {
      if (tryNumber >= MAX_ATTEMPTS) {
        reject(err);
        return;
      }
      const delay = delayMs ?? tryNumber * 150 + Math.random() * 100;
      setTimeout(() => {
        requestJson<T>(url, tryNumber + 1).then(resolve, reject);
      }, delay);
    };

    const req = https.get(
      {
        hostname: parsed.hostname,
        path: `${parsed.pathname}${parsed.search}`,
        family: 4,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        timeout: 8_000,
        agent,
      },
      (res) => {
        let body = "";

        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          const status = res.statusCode ?? 0;
          if (status >= 200 && status < 300) {
            try {
              resolve(JSON.parse(body) as T);
            } catch {
              reject(new Error(`Invalid JSON response from TMDB (${status})`));
            }
            return;
          }

          const retryAfterMs = parseRetryAfterMs(res.headers["retry-after"]);
          const err = new TmdbHttpError(status, parsed.pathname, retryAfterMs);
          const retryableStatus =
            status === 429 || status === 502 || status === 503 || status === 504;

          if (retryableStatus) {
            retryOrReject(err, retryAfterMs);
          } else {
            reject(err);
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

      if (transient) {
        retryOrReject(err);
      } else {
        reject(err);
      }
    });
  });
}

function buildPublicCacheKey(path: string, params: Record<string, string>): string {
  const sorted = Object.entries(params)
    .filter(([, v]) => v !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  const qs = new URLSearchParams({ language: "en-US", ...Object.fromEntries(sorted) });
  return `${path}?${qs.toString()}`;
}

function setMemCache(key: string, data: unknown, ttlSeconds: number) {
  if (memCache.size >= MAX_MEM_CACHE_ENTRIES) {
    const oldestKey = memCache.keys().next().value;
    if (oldestKey) memCache.delete(oldestKey);
  }
  memCache.set(key, {
    data,
    expires: Date.now() + ttlSeconds * 1000,
  });
}

async function fetchDirect<T>(
  path: string,
  params: Record<string, string>,
  cacheKey: string,
  ttlSeconds: number
): Promise<T> {
  const searchParams = new URLSearchParams({
    api_key: getApiKey(),
    language: "en-US",
    ...params,
  });
  const url = `${TMDB_BASE_URL}${path}?${searchParams.toString()}`;

  const data = await requestJson<T>(url);
  setMemCache(cacheKey, data, ttlSeconds);
  return data;
}

const cachedTmdbFetcher = (ttlSeconds: number, tag: string) =>
  unstable_cache(
    async (path: string, serializedParams: string) => {
      const params = JSON.parse(serializedParams) as Record<string, string>;
      const cacheKey = buildPublicCacheKey(path, params);
      return fetchDirect<unknown>(path, params, cacheKey, ttlSeconds);
    },
    ["tmdb-api-v1", tag, String(ttlSeconds)],
    { revalidate: ttlSeconds, tags: ["tmdb", `tmdb:${tag}`] }
  );

const cachedFetchers = new Map<string, ReturnType<typeof cachedTmdbFetcher>>();

function getCachedFetcher(ttlSeconds: number, tag: string) {
  const key = `${tag}:${ttlSeconds}`;
  let fn = cachedFetchers.get(key);
  if (!fn) {
    fn = cachedTmdbFetcher(ttlSeconds, tag);
    cachedFetchers.set(key, fn);
  }
  return fn;
}

async function fetchFromTmdb<T>(
  path: string,
  params: Record<string, string> = {},
  ttlSeconds: number = TMDB_TTL.LISTING,
  tag: string = "general"
): Promise<T> {
  const sortedParams = Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== "")
      .sort(([a], [b]) => a.localeCompare(b))
  );
  const cacheKey = buildPublicCacheKey(path, sortedParams);

  // Fast L1 in-memory hit avoids Next cache deserialization overhead within warm worker
  const mem = memCache.get(cacheKey);
  if (mem && mem.expires > Date.now()) {
    return mem.data as T;
  }

  // Deduplicate concurrent calls within the same render / worker tick
  const pending = inFlight.get(cacheKey);
  if (pending) {
    return pending as Promise<T>;
  }

  const run = (async () => {
    try {
      const fetcher = getCachedFetcher(ttlSeconds, tag);
      const data = await fetcher(path, JSON.stringify(sortedParams));
      setMemCache(cacheKey, data, ttlSeconds);
      return data as T;
    } catch (err) {
      // Only fall back to direct fetch if Next incrementalCache is unavailable (e.g. non-Next runtime);
      // real TMDB/HTTP errors must propagate so failures are not masked or doubled.
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("incrementalCache") || msg.includes("staticGenerationAsyncStorage")) {
        return fetchDirect<T>(path, sortedParams, cacheKey, ttlSeconds);
      }
      throw err;
    }
  })().finally(() => {
    inFlight.delete(cacheKey);
  });

  inFlight.set(cacheKey, run);
  return run;
}

export const tmdb = {
  trending: (timeWindow: "day" | "week" = "week", page = 1) =>
    fetchFromTmdb<MovieResponse>(
      `/trending/movie/${timeWindow}`,
      { page: String(page) },
      TMDB_TTL.LISTING,
      "trending"
    ),

  byCategory: (category: Category, page = 1) =>
    fetchFromTmdb<MovieResponse>(
      `/movie/${category}`,
      { page: String(page) },
      CATEGORY_TTL[category],
      `category:${category}`
    ),

  movieDetails: (id: number | string) =>
    fetchFromTmdb<MovieDetails>(
      `/movie/${id}`,
      {
        append_to_response:
          "credits,videos,recommendations,similar,keywords,release_dates,watch/providers,images,reviews",
      },
      TMDB_TTL.DETAILS,
      "movie-details"
    ),

  /** Lightweight movie payload for watchlists, profile cards, and genre taste lookups. */
  movieSummary: (id: number | string) =>
    fetchFromTmdb<MovieDetails>(
      `/movie/${id}`,
      {},
      TMDB_TTL.STATIC,
      "movie-summary"
    ),

  movieCredits: (id: number | string) =>
    fetchFromTmdb<Credits>(
      `/movie/${id}/credits`,
      {},
      TMDB_TTL.DETAILS,
      "movie-credits"
    ),

  moviesByGenre: (genreId: number | string, page = 1, sortBy = "popularity.desc") =>
    fetchFromTmdb<MovieResponse>(
      `/discover/movie`,
      {
        with_genres: String(genreId),
        page: String(page),
        sort_by: sortBy,
      },
      TMDB_TTL.LISTING,
      "discover"
    ),

  genres: () =>
    fetchFromTmdb<{ genres: Genre[] }>(
      "/genre/movie/list",
      {},
      TMDB_TTL.STATIC,
      "genres"
    ),

  searchMovies: (query: string, page = 1) =>
    fetchFromTmdb<MovieResponse>(
      "/search/movie",
      {
        query,
        page: String(page),
      },
      TMDB_TTL.SEARCH,
      "search"
    ),

  videos: (id: number | string) =>
    fetchFromTmdb<{ id: number; results: Video[] }>(
      `/movie/${id}/videos`,
      {},
      TMDB_TTL.DETAILS,
      "videos"
    ),

  person: (id: number | string) =>
    fetchFromTmdb<PersonDetails>(
      `/person/${id}`,
      {},
      TMDB_TTL.STATIC,
      "person"
    ),

  personMovieCredits: (id: number | string) =>
    fetchFromTmdb<PersonMovieCredits>(
      `/person/${id}/movie_credits`,
      {},
      TMDB_TTL.STATIC,
      "person-credits"
    ),

  searchPeople: (query: string, page = 1) =>
    fetchFromTmdb<PersonSearchResponse>(
      "/search/person",
      {
        query,
        page: String(page),
      },
      TMDB_TTL.SEARCH,
      "search-people"
    ),

  peopleByCategory: (category: "popular" | "trending", page = 1) =>
    category === "trending"
      ? fetchFromTmdb<PersonSearchResponse>(
          `/trending/person/week`,
          { page: String(page) },
          TMDB_TTL.LISTING,
          "people"
        )
      : fetchFromTmdb<PersonSearchResponse>(
          `/person/popular`,
          { page: String(page) },
          TMDB_TTL.LISTING,
          "people"
        ),

  collectionDetails: (id: number | string) =>
    fetchFromTmdb<CollectionDetails>(
      `/collection/${id}`,
      {},
      TMDB_TTL.DETAILS,
      "collection"
    ),

  movieKeywords: (id: number | string) =>
    fetchFromTmdb<KeywordsResult>(
      `/movie/${id}/keywords`,
      {},
      TMDB_TTL.DETAILS,
      "keywords"
    ),

  keywordsMovies: (keywordId: number | string, page = 1) =>
    fetchFromTmdb<MovieResponse>(
      `/keyword/${keywordId}/movies`,
      { page: String(page) },
      TMDB_TTL.LISTING,
      "keyword-movies"
    ),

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
    return fetchFromTmdb<MovieResponse>(
      "/discover/movie",
      params,
      TMDB_TTL.LISTING,
      "discover"
    );
  },
};

/** Memoized per-request so generateMetadata and the page share one fetch. */
export const getMovie = cache((id: number | string) => tmdb.movieDetails(id));
export const getPerson = cache((id: number | string) => tmdb.person(id));
export const getPersonCredits = cache((id: number | string) =>
  tmdb.personMovieCredits(id)
);
export const getCollection = cache((id: number | string) =>
  tmdb.collectionDetails(id)
);
export const getGenres = cache(() => tmdb.genres());
