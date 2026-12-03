import type {
  Credits,
  Genre,
  WatchProviderCountryEntry,
} from "@/types";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

const DIRECT_IMAGE_HOSTS = new Set([
  "image.tmdb.org",
  "secure.gravatar.com",
  "gravatar.com",
]);

export function isDirectImageUrl(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && DIRECT_IMAGE_HOSTS.has(url.hostname);
  } catch {
    return src.startsWith("/") && !src.startsWith("//");
  }
}

export function tmdbSrcSet(
  src: string,
  widths: number[]
): string | undefined {
  if (!src.startsWith(`${IMAGE_BASE_URL}/`)) return undefined;

  return widths
    .map((width) => {
      const sized = src.replace(
        /\/t\/p\/(?:w\d+|original)\//,
        `/t/p/w${width}/`
      );
      return `${sized} ${width}w`;
    })
    .join(", ");
}

/**
 * Build a TMDB image URL from a relative path.
 * Returns null when no path is present so callers can render a fallback.
 */
export function tmdbImage(
  path: string | null | undefined,
  size: string = "w500"
): string | null {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export const posterImage = (path: string | null | undefined, size = "w500") =>
  tmdbImage(path, size);

export const backdropImage = (path: string | null | undefined, size = "w1280") =>
  tmdbImage(path, size);

export const profileImage = (path: string | null | undefined, size = "w185") =>
  tmdbImage(path, size);

export function genreName(id: number, genres?: Genre[]): string {
  return genres?.find((g) => g.id === id)?.name ?? String(id);
}

/** Format a TMDB vote average (0-10) to one decimal place. */
export function formatRating(value: number): string {
  return value.toFixed(1);
}

/** Format a vote count into a compact number like 12.4K. */
export function formatVotes(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

export function getDirector(credits?: Credits) {
  return credits?.crew.find((c) => c.job === "Director");
}

/** Format a runtime in minutes to a human string like "2h 24m". */
export function formatRuntime(minutes: number | null): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

const WATCH_PROVIDER_COUNTRIES = ["US", "IN", "GB", "CA", "AU", "AE"] as const;

/** Pick the best country entry available in a watch-providers result. */
export function pickWatchProviderCountry(
  result:
    | {
        results?: { [countryCode: string]: WatchProviderCountryEntry };
      }
    | undefined
): { country: string; entry: WatchProviderCountryEntry } | undefined {
  if (!result?.results) return undefined;
  for (const country of WATCH_PROVIDER_COUNTRIES) {
    const entry = result.results[country];
    if (entry) return { country, entry };
  }
  return undefined;
}

/** Resolve MPAA/media certification from a release-dates result. */
export function getCertification(
  result:
    | {
        results?: {
          iso_3166_1: string;
          release_dates: {
            certification: string;
            release_date: string;
            type: number;
          }[];
        }[];
      }
    | undefined
): { country: string; certification: string } | null {
  if (!result?.results) return null;

  const preferred = ["US", "GB", "IN", "AU", "CA"];
  for (const country of preferred) {
    const entry = result.results.find((r) => r.iso_3166_1 === country);
    if (!entry) continue;
    const certified = entry.release_dates.find(
      (d) => d.certification && d.certification.trim() !== ""
    );
    if (certified) return { country, certification: certified.certification };
  }
  return null;
}

/** Format a fractional rating (0-1) used by TMDB review avatars. */
export function formatStarRating(value: number | null): string {
  if (!value) return "";
  return `${value}/10`;
}