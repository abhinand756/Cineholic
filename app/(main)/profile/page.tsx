import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Bookmark,
  Eye,
  Flame,
  Heart,
  MessageSquare,
  Pencil,
  Star,
  Trophy,
} from "lucide-react";

import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Like from "@/models/Like";
import Rating from "@/models/Rating";
import User from "@/models/User";
import WatchlistItem from "@/models/WatchlistItem";
import { tmdb } from "@/lib/tmdb";
import { getRecentlyViewed } from "@/lib/recently-viewed";

import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@/components/ui/Avatar";
import { MovieCard } from "@/components/movie/MovieCard";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import Image from "next/image";

const RECENTLY_VIEWED_LIMIT = 8;

export const metadata: Metadata = {
  title: "My Profile",
};

function cineLevel(ratingCount: number, commentCount: number) {
  const score = ratingCount + commentCount * 2;
  if (score >= 50) return { icon: <Trophy className="h-5 w-5" />, label: "Oscar Level", color: "text-yellow-400", pct: 100 };
  if (score >= 25) return { icon: <Trophy className="h-5 w-5" />, label: "Film Buff", color: "text-brand", pct: 70 };
  if (score >= 10) return { icon: <Flame className="h-5 w-5" />, label: "Movie Lover", color: "text-orange-400", pct: 45 };
  return { icon: <Flame className="h-5 w-5" />, label: "Newcomer", color: "text-zinc-400", pct: 20 };
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/profile");
  const userId = session.user.id as string;

  await connectToDatabase();

  const dbUser = await User.findById(userId).lean();
  const displayName = dbUser?.name ?? session.user.name ?? "";
  const displayImage = dbUser?.image ?? session.user.image ?? null;
  const coverImage = dbUser?.coverImage ?? null;

  const [ratings, likeCount, commentCount, watchlistItems, recentViews] =
    await Promise.all([
      Rating.find({ userId }).sort({ createdAt: -1 }).limit(12).lean(),
      Like.countDocuments({ userId }),
      Comment.countDocuments({ userId }),
      WatchlistItem.find({ userId }).sort({ createdAt: -1 }).limit(12).lean(),
      getRecentlyViewed(userId, RECENTLY_VIEWED_LIMIT),
    ]);

  const ratedMovies = await Promise.all(
    ratings.map(async (r) => {
      try {
        const movie = await tmdb.movieDetails(r.movieId);
        return {
          id: r.movieId,
          title: movie.title,
          poster_path: movie.poster_path,
          genres: movie.genres,
        };
      } catch {
        return null;
      }
    })
  );

  const watchlistMovieIds = watchlistItems.map((w) => w.movieId);
  const watchlistMovies = await Promise.all(
    watchlistMovieIds.slice(0, 12).map(async (id) => {
      try {
        const movie = await tmdb.movieDetails(id);
        return {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          overview: movie.overview,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          vote_count: movie.vote_count,
          genres: movie.genres,
          genre_ids: movie.genres.map((g) => g.id),
          adult: movie.adult,
          original_language: movie.original_language,
          original_title: movie.original_title,
          popularity: movie.popularity,
          video: movie.video,
        };
      } catch {
        return null;
      }
    })
  );
  const movies = watchlistMovies.filter(Boolean);

  const genreMap = new Map<number, number>();
  for (const m of [...ratedMovies, ...movies]) {
    if (!m) continue;
    for (const g of m.genres ?? []) {
      genreMap.set(g.id, (genreMap.get(g.id) ?? 0) + 1);
    }
  }
  const sortedGenres = [...genreMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxGenreCount = sortedGenres[0]?.[1] ?? 1;

  const recentMovies = await Promise.all(
    recentViews.slice(0, RECENTLY_VIEWED_LIMIT).map(async (v) => {
      try {
        const movie = await tmdb.movieDetails(v.movieId);
        return {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          overview: movie.overview,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          vote_count: movie.vote_count,
          genres: movie.genres,
          genre_ids: movie.genres.map((g) => g.id),
          adult: movie.adult,
          original_language: movie.original_language,
          original_title: movie.original_title,
          popularity: movie.popularity,
          video: movie.video,
        };
      } catch {
        return null;
      }
    })
  );
  const recent = recentMovies.filter(Boolean);
  const level = cineLevel(ratings.length, commentCount);
  const genreNames = await tmdb.genres();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header card */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="relative h-32">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt="Cover"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-brand/25 via-brand/5 to-accent/10" />
          )}
          <EditProfileModal
            initialName={displayName}
            initialImage={displayImage}
            initialCoverImage={coverImage}
          >
            <button
              type="button"
              className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-black/60"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit profile
            </button>
          </EditProfileModal>
        </div>
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar className="h-24 w-24 border-4 border-surface shadow-xl">
              {displayImage ? (
                <AvatarImage src={displayImage} alt={displayName} />
              ) : null}
              <AvatarFallback className="text-2xl">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="pb-1">
              <h1 className="text-2xl font-extrabold tracking-tight">
                {displayName}
              </h1>
              <p className="text-sm text-zinc-400">{session.user.email}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              icon={<Star className="h-5 w-5 text-accent" />}
              label="Movies rated"
              value={ratings.length}
            />
            <StatCard
              icon={<Heart className="h-5 w-5 text-rose-400" />}
              label="Likes"
              value={likeCount}
            />
            <StatCard
              icon={<MessageSquare className="h-5 w-5 text-sky-400" />}
              label="Comments"
              value={commentCount}
            />
            <StatCard
              icon={<Bookmark className="h-5 w-5 text-brand" />}
              label="In watchlist"
              value={watchlistItems.length}
            />
          </div>
        </div>
      </div>

      {/* Movie taste + level */}
      {(sortedGenres.length > 0 || ratings.length > 0) && (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-brand" />
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Your movie taste
                </h2>
              </div>
              <span
                className={`flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-bold ${level.color}`}
              >
                {level.icon}
                {level.label}
              </span>
            </div>
            {sortedGenres.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                {sortedGenres.map(([id, count]) => {
                  const name =
                    genreNames.genres.find((g) => g.id === id)?.name ?? `Genre ${id}`;
                  const pct = Math.round((count / maxGenreCount) * 100);
                  return (
                    <div key={id} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 truncate text-xs font-medium text-zinc-400">
                        {name}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand to-accent transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-5 text-right text-xs tabular-nums text-zinc-500">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">
                Rate movies and build your watchlist to unlock your taste profile.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold uppercase tracking-wider">Cine level</h2>
            </div>
            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <p className="text-lg font-bold text-zinc-100">{level.label}</p>
                <p className="text-xs text-zinc-500">
                  {level.pct}% to the next rank
                </p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand via-accent to-yellow-400 transition-all"
                  style={{ width: `${level.pct}%` }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                {ratings.length} ratings · {commentCount * 2} points from comments.
                <br />
                Reach 25 points to become a <b className="text-brand">Film Buff</b> and
                50 for <b className="text-yellow-400">Oscar Level</b>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Recently viewed */}
      {recent.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-brand" />
            <h2 className="text-xl font-bold">Recently viewed</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(165px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] md:grid-cols-[repeat(auto-fit,minmax(210px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(225px,1fr))]">
            {recent.map((movie) => (
              <MovieCard key={movie!.id} movie={movie!} />
            ))}
          </div>
        </section>
      )}

      {/* Recent ratings */}
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">My Ratings</h2>
        {ratings.length === 0 ? (
          <EmptyState
            text="You haven't rated any movies yet."
            href="/movies"
            cta="Explore movies"
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ratings.map((r, i) => {
              const movie = ratedMovies[i];
              return (
                <Link
                  key={(r._id as string).toString()}
                  href={`/movies/${r.movieId}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 transition-colors hover:border-brand/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                      {movie?.poster_path && (
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                          alt={movie.title}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-300">
                        {movie?.title ?? `Movie #${r.movieId}`}
                      </p>
                      <p className="text-xs text-zinc-600">
                        Rated{" "}
                        {new Date(r.createdAt as Date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Star className="h-4 w-4 fill-accent text-accent" />
                    <span className="font-bold">{r.value}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Watchlist */}
      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">My Watchlist</h2>
          <Link href="/watchlist" className="text-sm text-zinc-400 hover:text-brand">
            View all
          </Link>
        </div>
        {movies.length === 0 ? (
          <EmptyState
            text="Your watchlist is empty."
            href="/movies"
            cta="Discover movies"
          />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(165px,1fr))] gap-5 sm:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] md:grid-cols-[repeat(auto-fit,minmax(210px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(225px,1fr))]">
            {movies.map((movie) => (
              <MovieCard key={movie!.id} movie={movie!} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-4">
      {icon}
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

function EmptyState({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-16 text-center">
      <p className="text-sm text-zinc-500">{text}</p>
      <Link
        href={href}
        className="mt-3 rounded-full bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dim"
      >
        {cta}
      </Link>
    </div>
  );
}