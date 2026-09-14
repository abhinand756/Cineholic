import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Clapperboard,
  Clock,
  DollarSign,
  Film,
  Globe,
  Languages,
  Star,
} from "lucide-react";

import { getMovie } from "@/lib/tmdb";
import {
  backdropImage,
  formatRating,
  formatRuntime,
  formatVotes,
  getCertification,
  getDirector,
  posterImage,
} from "@/lib/movie-utils";
import { auth } from "@/lib/auth";
import { getMovieStats } from "@/lib/movie-interactions";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";
import { recordRecentlyViewed } from "@/lib/recently-viewed";

import { MovieInteractions } from "@/components/movie/MovieInteractions";
import { CommentSection } from "@/components/movie/CommentSection";
import { CastCarousel } from "@/components/movie/CastCarousel";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { MovieRow } from "@/components/movie/MovieRow";
import { WhereToWatch } from "@/components/movie/WhereToWatch";
import { MovieGallery } from "@/components/movie/MovieGallery";
import { ShareButton } from "@/components/movie/ShareButton";
import { CriticReviews } from "@/components/movie/CriticReviews";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { id } = await params;
  const movieId = Number(id);
  if (!movieId) return { title: "Movie not found" };

  try {
    const movie = await getMovie(movieId);
    const poster = posterImage(movie.poster_path, "w780");
    return {
      title: movie.title,
      description: movie.overview?.slice(0, 160) ?? `${movie.title} — details, cast and reviews.`,
      openGraph: {
        title: `${movie.title} — Cineholic`,
        description: movie.overview?.slice(0, 160) ?? undefined,
        images: poster ? [{ url: poster, alt: movie.title }] : undefined,
        type: "video.movie",
      },
      twitter: {
        card: "summary_large_image",
        title: movie.title,
        description: movie.overview?.slice(0, 160) ?? undefined,
        images: poster ? [poster] : undefined,
      },
    };
  } catch {
    return { title: "Movie not found" };
  }
}

export default async function MoviePage({ params }: RouteParams) {
  const { id } = await params;
  const movieId = Number(id);
  if (!movieId) notFound();

  let movie;
  try {
    movie = await getMovie(movieId);
  } catch {
    notFound();
  }

  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (userId) {
    recordRecentlyViewed(userId, movieId).catch(() => undefined);
  }

  const [stats, comments] = await Promise.all([
    getMovieStats(movieId, userId),
    (async () => {
      await connectToDatabase();
      const docs = await Comment.find({ movieId }).sort({ createdAt: -1 }).limit(50).lean();
      return docs.map((c) => ({
        _id: (c._id as string).toString(),
        movieId: c.movieId,
        userId: String(c.userId),
        username: c.username,
        userImage: c.userImage ?? undefined,
        text: c.text,
        upvoteCount: c.upvotes?.length ?? 0,
        upvotedByMe: userId
          ? Boolean(
            c.upvotes?.find(
              (u: { userId: string }) => String(u.userId) === userId
            )
          )
          : false,
        createdAt: (c.createdAt as Date).toISOString(),
      }));
    })(),
  ]);

  const backdrop = backdropImage(movie.backdrop_path, "w1280");
  const poster = posterImage(movie.poster_path, "w780");
  const director = getDirector(movie.credits);
  const trailer = movie.videos?.results.find(
    (v) => v.site === "YouTube" && v.type === "Trailer" && v.official
  );
  const tagline = movie.tagline?.length ? movie.tagline : null;
  const certification = getCertification(movie.release_dates);
  const collection = movie.belongs_to_collection;
  const backdropImages = movie.images?.backdrops ?? [];

  return (
    <article className="-mt-16">
      {/* -------- Backdrop hero -------- */}
      <div className="relative">
        <div className="relative h-[60vh] min-h-[300px] w-full overflow-hidden">
          {backdrop ? (
            <Image
              src={backdrop}
              alt={movie.title}
              fill
              priority
              sizes="(min-width: 1920px) 1920px, 100vw"
              className="object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-surface-2 to-surface" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  {movie.title}
                </h1>{tagline && (
                  <p className="mt-1 text-zinc-400">{tagline}</p>
                )}
              </div>
              <div className="shrink-0">
                <div className="glass flex items-center gap-4 rounded-2xl border border-white/10 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Star className="h-6 w-6 fill-accent text-accent" />
                      <span className="text-2xl font-extrabold">
                        {formatRating(movie.vote_average)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Total {formatVotes(movie.vote_count)} votes
                    </p>
                  </div>
                  <div className="h-10 w-px bg-white/15" />
                  <div className="text-right">
                    <p className="text-xl font-bold text-emerald-400">
                      {stats.ratingCount > 0 ? stats.ratingAverage.toFixed(1) : "—"}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {stats.ratingCount} Cineholic ratings
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* -------- Content -------- */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          {/* Poster column */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-black/50">
              {poster ? (
                <Image
                  src={poster}
                  alt={`${movie.title} poster`}
                  width={780}
                  height={1170}
                  className="w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
                  <Film className="h-16 w-16 text-zinc-700" />
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {movie.genres.map((g) => (
                <Link
                  key={g.id}
                  href={`/genre/${g.id}`}
                  className="rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-brand/50 hover:text-brand"
                >
                  {g.name}
                </Link>
              ))}
            </div>

            {trailer && (
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition-all hover:bg-brand hover:border-brand"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Watch Trailer
              </a>
            )}
          </div>

          {/* Main column */}
          <div className="min-w-0">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-400">
              {certification && (
                <span
                  title={`Certification: ${certification.country}`}
                  className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-zinc-600 px-1.5 text-[11px] font-bold tracking-wide text-zinc-300"
                >
                  {certification.certification}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {movie.release_date
                  ? new Date(movie.release_date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                  : "Unknown release date"}
              </span>
              {movie.runtime ? (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {formatRuntime(movie.runtime)}
                </span>
              ) : null}
              {movie.status ? <span>{movie.status}</span> : null}
              {movie.spoken_languages?.length ? (
                <span className="flex items-center gap-1.5">
                  <Languages className="h-4 w-4" />
                  {movie.spoken_languages[0].english_name}
                </span>
              ) : null}
            </div>

            {/* Overview */}
            <section className="mt-6">
              <h2 className="text-xl font-bold">Overview</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-zinc-300">
                {movie.overview || "No overview available for this movie yet."}
              </p>
            </section>

            {/* Interactions */}
            <section className="mt-7 flex flex-wrap items-center gap-4">
              <RatingBadge value={movie.vote_average} votes={movie.vote_count} />
              <div className="h-6 w-px bg-line" />
              <MovieInteractions movieId={movieId} initialStats={stats} />
              <ShareButton title={movie.title} />
            </section>

            {/* Director strip */}
            {director && (
              <Link
                href={`/person/${director.id}`}
                className="group mt-8 flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4 transition-colors hover:border-brand/40"
              >
                <div className="relative h-16 w-16 overflow-hidden rounded-full border border-white/10">
                  {director.profile_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w185${director.profile_path}`}
                      alt={director.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface-2 text-xl font-bold text-zinc-600">
                      {director.name[0]}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-zinc-500">
                    Directed by
                  </p>
                  <p className="text-base font-semibold group-hover:text-brand">
                    {director.name}
                  </p>
                </div>
              </Link>
            )}

            {/* Collection */}
            {collection && (
              <section className="mt-8">
                <Link
                  href={`/collection/${collection.id}`}
                  className="group flex items-center gap-4 overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-brand/40"
                >
                  <div className="relative h-28 w-20 shrink-0 overflow-hidden">
                    {collection.poster_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w185${collection.poster_path}`}
                        alt={collection.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/30 to-surface-2">
                        <Clapperboard className="h-6 w-6 text-brand" />
                      </div>
                    )}
                  </div>
                  <div className="py-4 pr-4">
                    <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                      Part of the collection
                    </p>
                    <p className="text-lg font-bold transition-colors group-hover:text-brand">
                      {collection.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Explore the full {collection.name} series
                    </p>
                  </div>
                </Link>
              </section>
            )}

            <WhereToWatch data={movie["watch/providers"]} />

            {/* Facts grid */}
            <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                {
                  icon: <DollarSign className="h-4 w-4" />,
                  label: "Budget",
                  value: movie.budget ? `$${movie.budget.toLocaleString()}` : "—",
                },
                {
                  icon: <DollarSign className="h-4 w-4" />,
                  label: "Revenue",
                  value: movie.revenue ? `$${movie.revenue.toLocaleString()}` : "—",
                },
                {
                  icon: <Globe className="h-4 w-4" />,
                  label: "Original Language",
                  value: movie.original_language?.toUpperCase() ?? "—",
                },
                {
                  icon: <Film className="h-4 w-4" />,
                  label: "Vote Count",
                  value: movie.vote_count?.toLocaleString() ?? "—",
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-line bg-surface p-4"
                >
                  <div className="flex items-center gap-2 text-zinc-500">
                    {fact.icon}
                    <span className="text-xs uppercase tracking-wider">
                      {fact.label}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm font-semibold">{fact.value}</p>
                </div>
              ))}
            </section>

            {/* Cast */}
            {movie.credits && movie.credits.cast.length > 0 && (
              <section className="mt-10">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <h2 className="text-xl font-bold">
                    Top Cast
                    <span className="ml-2 text-sm font-normal text-zinc-500">
                      {movie.credits.cast.length} actors
                    </span>
                  </h2>
                  <Link
                    href={`/movies/${movieId}/crew`}
                    className="flex items-center gap-0 text-sm font-medium text-brand hover:underline"
                  >
                    Full cast &amp; crew
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <CastCarousel cast={movie.credits.cast} />
              </section>
            )}

            {/* Backdrop gallery */}
            {backdropImages.length > 0 && <MovieGallery backdrops={backdropImages} />}

            {/* Critic reviews */}
            <CriticReviews reviews={movie.reviews?.results ?? []} />

            {/* Production companies */}
            {movie.production_companies?.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 text-xl font-bold">Production</h2>
                <div className="flex flex-wrap gap-3">
                  {movie.production_companies.slice(0, 8).map((company) => (
                    <div
                      key={company.id}
                      className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5"
                    >
                      {company.logo_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${company.logo_path}`}
                          alt={company.name}
                          width={24}
                          height={24}
                          className="max-h-6 w-auto object-contain"
                          style={{ filter: "brightness(0) invert(1)" }}
                        />
                      ) : (
                        <Film className="h-4 w-4 text-zinc-500" />
                      )}
                      <span className="text-sm font-medium">{company.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Comments */}
            <section className="mt-12">
              <CommentSection
                movieId={movieId}
                initialComments={comments}
                count={stats.commentCount}
              />
            </section>
          </div>
        </div>

        {/* Similar movies */}
        {movie.similar && movie.similar.results.length > 0 && (
          <div className="mt-16">
            <MovieRow
              title="You might also like"
              movies={movie.similar.results.slice(0, 20)}
              viewAllHref={`/movies?similar=${movieId}`}
            />
          </div>
        )}
      </div>
    </article>
  );
}