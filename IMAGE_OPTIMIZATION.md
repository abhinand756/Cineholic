# Cineholic Image Optimization

## Architecture

TMDB and Gravatar movie assets are delivered directly from their existing CDNs.
Cineholic no longer sends these assets through `/_next/image`.

`components/ui/CdnImage.tsx` is the shared image component. It:

- renders direct CDN URLs with native `img`
- supports responsive `srcset` and `sizes`
- uses native lazy loading below the fold
- gives only the hero image eager loading and high fetch priority
- validates supported image hosts by exact hostname
- swaps failed CDN images to an inline SVG fallback
- prevents fallback error loops

TMDB URL construction remains centralized in `lib/movie-utils.ts`.

## TMDB sizing

| Use | TMDB size |
| --- | --- |
| Thumbnails, provider & studio logos | w92 |
| Cast, crew, reviews & compact profiles | w185 |
| Standard movie cards | w342 (srcset: w185, w342, w500) |
| Movie detail posters | w500 (srcset: w342, w500, w780) |
| Gallery thumbnails | w300 (srcset: w300, w780) |
| Actor detail profiles | h632 |
| Standard backdrops | w780 |
| Hero and wide detail backdrops | w1280 (srcset: w780, w1280) |

The component does not use `original` for routine UI assets.

## Next.js configuration

The following settings remain for the unlikely case that a local or permitted asset still needs Next.js optimization:

- `minimumCacheTTL`: 31 days
- `formats`: WebP only
- `qualities`: 75 only
- Restrictive `deviceSizes` and `imageSizes`
- No TMDB or Gravatar remote optimization pattern

The restricted cache TTL applies only to optimized assets. TMDB CDN cache behavior is controlled by TMDB.

## Usage reduction

The previous architecture optimized already sized TMDB CDN URLs through Vercel and could generate a
separate Vercel variant for each width and quality combination. Direct CDN delivery removes that
second hop and the associated transformation, cache write, and cache read usage.

No server-side image proxy or additional paid service was introduced.

## Maintenance

- Add a CDN host only after an exact-hostname security review.
- Keep TMDB sizes limited to TMDB-supported values.
- Add a stable TMDB srcset only when the rendered dimensions justify it.
- Keep hero preload limited to the actual LCP image.
- Do not add timestamps or cache-busting parameters to movie URLs.
- Preserve explicit aspect-ratio containers to prevent layout shifts.
- Run a network check after deployment and confirm movie assets never request `/_next/image`.
