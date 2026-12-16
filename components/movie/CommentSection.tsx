"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, Send, ThumbsUp, Trash2 } from "lucide-react";

import type { Comment } from "@/types";
import { Button } from "@/components/ui/Button";
import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";
import { useUserAvatar } from "@/components/providers";
import { useMovieUserState } from "@/components/movie/MovieUserStateProvider";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function CommentSection({
  movieId,
  initialComments,
  count,
}: {
  movieId: number;
  initialComments: Comment[];
  count: number;
}) {
  const { data: session, status } = useSession();
  const avatarSrc = useUserAvatar();
  const { upvotedCommentIds } = useMovieUserState();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [upvoteOverrides, setUpvoteOverrides] = useState<
    Record<string, { upvotedByMe: boolean; upvoteCount: number }>
  >({});
  const [commentCount, setCommentCount] = useState(count);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  const submit = async () => {
    const trimmed = text.trim();
    if (status !== "authenticated" || !session?.user) return;
    if (!trimmed || posting) return;

    setPosting(true);
    try {
      const res = await fetch(`/api/movies/${movieId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [data.comment, ...prev]);
        setCommentCount((n) => n + 1);
        setText("");
      } else {
        const err = await res.json();
        alert(err.error ?? "Failed to post comment");
      }
    } finally {
      setPosting(false);
    }
  };

  const remove = async (commentId: string) => {
    const res = await fetch(`/api/movies/${movieId}/comments/${commentId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      setCommentCount((n) => Math.max(0, n - 1));
    }
  };

  const upvote = async (commentId: string) => {
    if (status !== "authenticated") return signIn(undefined, { callbackUrl: window.location.href });
    const res = await fetch(
      `/api/movies/${movieId}/comments/${commentId}/upvote`,
      { method: "POST" }
    );
    if (res.ok) {
      const data = await res.json();
      setUpvoteOverrides((prev) => ({
        ...prev,
        [commentId]: {
          upvotedByMe: data.upvoted,
          upvoteCount: data.upvoteCount,
        },
      }));
    }
  };

  return (
    <section id="comments" className="scroll-mt-24">
      <div className="mb-5 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-brand" />
        <h2 className="text-xl font-bold">
          Discussion
          <span className="ml-2 text-sm font-normal text-zinc-500">({commentCount})</span>
        </h2>
      </div>

      {status === "authenticated" && session?.user ? (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
          <Avatar className="h-10 w-10">
            {avatarSrc ? (
              <AvatarImage src={avatarSrc} alt={session.user.name ?? ""} />
            ) : null}
            <AvatarFallback>{getInitials(session.user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts on this movie…"
              rows={3}
              maxLength={600}
              className="w-full resize-none rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm placeholder:text-zinc-500 focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-zinc-600">{text.length}/600</span>
              <Button
                onClick={submit}
                disabled={!text.trim() || posting}
                size="sm"
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                {posting ? "Posting…" : "Post comment"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => signIn(undefined, { callbackUrl: `/movies/${movieId}#comments` })}
          className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/2 px-4 py-5 text-sm text-zinc-400 transition-colors hover:border-brand/40 hover:text-white"
        >
          Sign in to join the discussion
        </button>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-600">
            No comments yet — be the first to share your thoughts!
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {comments.map((comment) => {
              const isOwner = session?.user?.id === comment.userId;
              const override = upvoteOverrides[comment._id];
              const upvotedByMe =
                override?.upvotedByMe ??
                (upvotedCommentIds
                  ? upvotedCommentIds.has(comment._id)
                  : comment.upvotedByMe);
              const upvoteCount = override?.upvoteCount ?? comment.upvoteCount;
              return (
                <motion.div
                  key={comment._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border border-line bg-surface p-4"
                  )}
                >
                  <Avatar className="h-9 w-9">
                    {comment.userImage ? (
                      <AvatarImage src={comment.userImage} alt={comment.username} />
                    ) : null}
                    <AvatarFallback>{getInitials(comment.username)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{comment.username}</span>
                      <span className="text-xs text-zinc-600">
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">
                      {comment.text}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <button
                      onClick={() => upvote(comment._id)}
                      aria-label="Upvote comment"
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all active:scale-90",
                        upvotedByMe
                          ? "border-brand/50 bg-brand/15 text-brand"
                          : "border-line text-zinc-500 hover:border-brand/40 hover:text-brand"
                      )}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {upvoteCount > 0 ? upvoteCount : "Helpful"}
                    </button>
                    {isOwner && (
                      <button
                        onClick={() => remove(comment._id)}
                        aria-label="Delete comment"
                        className="rounded-full p-2 text-zinc-600 transition-colors hover:bg-white/5 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}