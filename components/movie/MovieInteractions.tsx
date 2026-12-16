"use client";

import { useEffect, useRef, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Check, ChevronDown, Heart, Star } from "lucide-react";

import type { MovieStats } from "@/lib/movie-interactions";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useMovieUserState } from "@/components/movie/MovieUserStateProvider";

const RATING_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function MovieInteractions({
  movieId,
  initialStats,
}: {
  movieId: number;
  initialStats: MovieStats;
}) {
  const { data: session, status } = useSession();
  const { stats: userStats } = useMovieUserState();

  const [overrides, setOverrides] = useState<{
    liked?: boolean;
    likeCount?: number;
    watchlisted?: boolean;
    userRating?: number | null;
  }>({});
  const [ratingOpen, setRatingOpen] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [busy, setBusy] = useState<"like" | "watchlist" | "rating" | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const liked = overrides.liked ?? userStats?.userLiked ?? initialStats.userLiked;
  const likeCount =
    overrides.likeCount ?? userStats?.likeCount ?? initialStats.likeCount;
  const watchlisted =
    overrides.watchlisted ?? userStats?.watchlisted ?? initialStats.watchlisted;
  const userRating =
    overrides.userRating !== undefined
      ? overrides.userRating
      : userStats
        ? userStats.userRating
        : initialStats.userRating;

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openRating = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setRatingOpen(true);
  };

  const closeRating = (delay = 150) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setRatingOpen(false);
      setHoverRating(null);
    }, delay);
  };

  const requireLogin = async () => {
    await signIn(undefined, { callbackUrl: `/movies/${movieId}` });
  };

  const apply = async (
    path: string,
    opts: { method: string; body?: object },
    kind: "like" | "watchlist" | "rating"
  ) => {
    setBusy(kind);
    try {
      const res = await fetch(path, {
        method: opts.method,
        headers: { "Content-Type": "application/json" },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } finally {
      setBusy(null);
    }
  };

  const toggleLike = async () => {
    if (status !== "authenticated" || !session?.user) return requireLogin();
    const prevLiked = liked;
    const prevCount = likeCount;
    const next = !prevLiked;
    setOverrides((o) => ({
      ...o,
      liked: next,
      likeCount: prevCount + (next ? 1 : -1),
    }));
    const res = await apply(
      `/api/movies/${movieId}/like`,
      { method: "POST", body: { liked: next } },
      "like"
    );
    if (!res) {
      setOverrides((o) => ({
        ...o,
        liked: prevLiked,
        likeCount: prevCount,
      }));
    }
  };

  const toggleWatchlist = async () => {
    if (status !== "authenticated" || !session?.user) return requireLogin();
    const prev = watchlisted;
    const next = !prev;
    setOverrides((o) => ({ ...o, watchlisted: next }));
    const res = await apply(
      `/api/watchlist`,
      { method: next ? "POST" : "DELETE", body: { movieId } },
      "watchlist"
    );
    if (!res) {
      setOverrides((o) => ({ ...o, watchlisted: prev }));
    }
  };

  const setRating = async (value: number) => {
    if (status !== "authenticated" || !session?.user) return requireLogin();
    const prevRating = userRating;
    const current = prevRating === value ? null : value;
    setOverrides((o) => ({ ...o, userRating: current }));
    setRatingOpen(false);
    setHoverRating(null);
    const res = await apply(
      `/api/movies/${movieId}/ratings`,
      { method: "POST", body: { value: current } },
      "rating"
    );
    if (!res) {
      setOverrides((o) => ({ ...o, userRating: prevRating }));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Like */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleLike}
        disabled={busy === "like"}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
          liked
            ? "border-rose-500/50 bg-rose-500/15 text-rose-400"
            : "border-line bg-white/5 text-zinc-300 hover:bg-white/10",
          status !== "authenticated" && "opacity-50"
        )}
      >
        <Heart className={cn("h-4 w-4", liked && "fill-rose-500 text-rose-500")} />
        {liked ? "Liked" : "Like"}
        <span className="text-xs text-zinc-500">{likeCount}</span>
      </motion.button>

      {/* Watchlist */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleWatchlist}
        disabled={busy === "watchlist"}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
          watchlisted
            ? "border-brand/50 bg-brand/15 text-brand"
            : "border-line bg-white/5 text-zinc-300 hover:bg-white/10",
          status !== "authenticated" && "opacity-50"
        )}
      >
        {watchlisted ? (
          <Check className="h-4 w-4" />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}
        {watchlisted ? "In watchlist" : "Watchlist"}
      </motion.button>

      {/* Rating */}
      {status === "authenticated" ? (
        <div
          className="relative"
          onMouseEnter={openRating}
          onMouseLeave={() => closeRating(200)}
        >
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setRatingOpen((o) => !o)}
            disabled={busy === "rating"}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
              userRating
                ? "border-accent/50 bg-accent/15 text-accent"
                : "border-line bg-white/5 text-zinc-300 hover:bg-white/10"
            )}
          >
            <Star
              className={cn(
                "h-4 w-4 transition-colors",
                userRating && "fill-accent text-accent"
              )}
            />
            {userRating ? "Rated" : "Rate"}
            {userRating ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-black">
                {userRating}
              </span>
            ) : (
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-zinc-500 transition-transform duration-200",
                  ratingOpen && "rotate-180"
                )}
              />
            )}
          </motion.button>

          <AnimatePresence>
            {ratingOpen && (
              <>
                <motion.div
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => closeRating(0)}
                  className="fixed inset-0 z-40"
                />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="absolute right-0 z-50 mt-3 min-w-[264px] rounded-2xl border border-line bg-surface p-3 shadow-2xl shadow-black/50"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                      Rate this movie
                    </span>
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={hoverRating ?? userRating ?? "none"}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="min-w-7 text-center text-sm font-black text-accent"
                      >
                        {hoverRating ?? userRating ?? ""}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <div
                    className="flex items-center gap-0.5 rounded-xl bg-white/5 px-2 py-1.5"
                    onMouseEnter={openRating}
                    onMouseLeave={() => closeRating(200)}
                  >
                    {RATING_STEPS.map((value) => {
                      const active = (hoverRating ?? userRating) ?? 0;
                      return (
                        <motion.button
                          key={value}
                          whileHover={{ scale: 1.3, rotate: -6 }}
                          whileTap={{ scale: 0.85 }}
                          onMouseEnter={() => setHoverRating(value)}
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value}`}
                          className="p-0.5"
                        >
                          <Star
                            className={cn(
                              "h-6 w-6 transition-colors duration-100",
                              value <= active
                                ? "fill-accent text-accent"
                                : "text-zinc-600"
                            )}
                          />
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-zinc-500">
                    <span>Hate it</span>
                    <span>Love it</span>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <Button variant="ghost" size="sm" onClick={requireLogin} className="gap-2">
          <Star className="h-4 w-4" />
          Sign in to rate
        </Button>
      )}
    </div>
  );
}